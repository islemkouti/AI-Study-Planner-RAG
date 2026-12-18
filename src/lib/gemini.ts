type GeminiPart = { text?: string; thought?: boolean };
type GeminiError = { status?: string; details?: { reason?: string }[] };
type GeminiFailure = "network_denied" | "timeout" | "api_key" | "max_tokens" | "blocked";
type GeminiResult = { text: string; status: number; failure?: GeminiFailure };

export function getGeminiResponseStatus({ status }: GeminiResult): number {
  if (status === 422 || status === 429) return status;
  return status === 0 || status === 503 ? 503 : 502;
}

export function getGeminiErrorMessage({ status, failure }: GeminiResult): string {
  if (failure === "network_denied") return "Le processus Next.js n’a pas accès au réseau. Lancez le serveur depuis un terminal qui autorise les connexions HTTPS.";
  if (failure === "timeout") return "Gemini a dépassé le délai de réponse. Réessayez dans quelques instants.";
  if (failure === "max_tokens") return "Gemini a atteint sa limite de tokens de sortie. Réduisez la taille de la demande.";
  if (failure === "blocked") return "Gemini a bloqué cette demande. Reformulez-la.";
  if (status === 0) return "Gemini est inaccessible. Vérifiez la connexion internet du serveur.";
  if (failure === "api_key" || status === 401 || status === 403) {
    return "Gemini a refusé l’accès. Vérifiez la clé GEMINI_API_KEY, ses restrictions et l’activation de l’API.";
  }
  if (status === 400) return "Gemini a rejeté le format ou les paramètres de la demande.";
  if (status === 404) return "Le modèle Gemini configuré est introuvable. Vérifiez GEMINI_MODEL dans .env.";
  if (status === 429) return "La limite ou le quota Gemini est atteint. Vérifiez le quota de votre clé Google AI Studio.";
  if (status >= 500) return "Le service Gemini rencontre un problème temporaire. Réessayez dans quelques instants.";
  return "Gemini n'a pas pu traiter la demande. Vérifiez la configuration de l'API.";
}

export async function generateWithGemini(
  prompt: string,
  options: { temperature?: number; json?: boolean; maxOutputTokens?: number; document?: { mimeType: string; data: string } } = {},
): Promise<GeminiResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_NOT_CONFIGURED");

  const model = (process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite").replace(/^models\//, "");
  const configuredLimit = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS);
  const maxOutputTokens = Number.isInteger(configuredLimit) && configuredLimit > 0 && configuredLimit <= 65_536
    ? configuredLimit
    : options.maxOutputTokens ?? 4_096;
  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }, ...(options.document ? [{ inlineData: options.document }] : [])] }],
          generationConfig: {
            temperature: options.temperature ?? 0.5,
            maxOutputTokens,
            ...(options.json ? { responseMimeType: "application/json" } : {}),
          },
        }),
        signal: AbortSignal.timeout(45_000),
      },
    );
  } catch (error) {
    const cause = error instanceof Error ? error.cause as { code?: string } | undefined : undefined;
    const code = cause?.code;
    console.error("Gemini connection failed:", code ?? (error instanceof Error ? error.name : "unknown"));
    if (code === "EACCES" || code === "EPERM") return { text: "", status: 0, failure: "network_denied" };
    if ((error instanceof Error && error.name === "TimeoutError") || code === "UND_ERR_CONNECT_TIMEOUT") {
      return { text: "", status: 0, failure: "timeout" };
    }
    return { text: "", status: 0 };
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const providerError = data?.error as GeminiError | undefined;
    const reason = providerError?.details?.find((detail) => detail.reason)?.reason;
    console.error("Gemini API error:", JSON.stringify({
      httpStatus: response.status,
      code: providerError?.status,
      reason,
      model,
    }));
    return { text: "", status: response.status, failure: reason?.startsWith("API_KEY_") ? "api_key" : undefined };
  }
  const candidate = data?.candidates?.[0];
  if (candidate?.finishReason === "MAX_TOKENS") return { text: "", status: 502, failure: "max_tokens" };
  if (data?.promptFeedback?.blockReason || candidate?.finishReason === "SAFETY") {
    return { text: "", status: 422, failure: "blocked" };
  }
  const text = (candidate?.content?.parts as GeminiPart[] | undefined)
    ?.filter((part) => !part.thought)
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  return { text: text ?? "", status: text ? response.status : 502 };
}
