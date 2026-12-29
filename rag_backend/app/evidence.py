"""Application-only extractive answer policy. No scientific profile imports."""
import re
import unicodedata


def fold(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", text.casefold())
                   if not unicodedata.combining(c))


# Only constrain clearly identified fields. These patterns are lexical hints,
# not entailment tests. Multiple fields can be requested in one turn.
FIELDS = {
    "prix": (r"\b(?:cout[eent]*|prix|tarif|price|costs?|how much)\b",
             r"€|\$|£|\b(?:euros?|usd|eur|dinars?|tnd|gratuit\w*|free|prix|tarif|price|costs?|coute)\b"),
    "horaire": (r"\b(?:heure|horaire|what time)\b|\d\s*(?:h\b|h\d|:\d)",
                 r"\d\s*(?:h\b|h\d|:\d|am\b|pm\b)|\b(?:midi|minuit|noon|midnight|heures?)\b"),
    "destination": (r"\b(?:destination|dessert|desservi\w*)\b",
                    r"\b(?:destination|dessert|desservi\w*|arrive|rejoint|vers|mene|reaches|serves)\b"),
    "justificatif": (r"\b(?:justificatif|piece d.identite|what document)\b",
                     r"\b(?:present\w*|justificatif|carte|piece|document|card|passport|passeport)\b"),
    "identifiant": (r"\b(?:code du|code de|code fictif|identifiant|reference du|identifier)\b",
                    r"\b(?:code|identifiant|reference|identifier)\b"),
}


def targets(question: str) -> set[str]:
    return {name for name, (ask, _) in FIELDS.items() if re.search(ask, fold(question))}


def matches(text: str, fields: set[str]) -> set[str]:
    return {name for name in fields if re.search(FIELDS[name][1], fold(text))}


def vague(question: str) -> bool:
    return bool(re.fullmatch(
        r"(?:(?:et )?pour [^,?]+,\s*)?(?:c.est quoi|qu.en est.il|what about it|what is it)"
        r"(?: exactement| exactly)?[ ?!.]*", fold(question.strip())))


def unrelated(question: str, passage: str) -> bool:
    """Conservative lexical rejection, not a claim of semantic relevance."""
    stop = set("quel quels quelle quelles est sont dans avec pour cette que qui explique donne selon "
               "document cours texte what which the how does this and from about please".split())
    def terms(s):
        return set(re.findall(r"[^\W_]{3,}", fold(s))) - stop
    anchors = terms(question)
    return len(anchors) >= 2 and not anchors.intersection(terms(passage))


def catalog(excerpts: dict[str, str]) -> dict[str, tuple[str, str]]:
    choices = {}
    for source, text in excerpts.items():
        for i, part in enumerate(re.split(r"(?<=[.!?])\s+|[\r\n]+", text), 1):
            sentence = part.strip()
            if 0 < len(sentence) <= 1000:
                choices[f"{source}.{i}"] = (source, sentence)
    return choices


def check(statement: str, quote: str) -> str | None:
    if re.findall(r"\d+(?:[.,:]\d+)*", statement) != re.findall(r"\d+(?:[.,:]\d+)*", quote):
        return "Valeurs numériques différentes de la citation."
    # Allow a literal subphrase only in the internal legacy Claim contract.
    if statement not in quote:
        return "Affirmation non reproduite dans la citation."
    return None


def conflict(quote: str, texts: list[str]) -> bool:
    """Reject identical numeric templates with divergent values, including across hits."""
    if not re.search(r"\d", quote):
        return False
    def template(s: str) -> str:
        return re.sub(r"\d+(?:[.,]\d+)?", "#", fold(s)).strip(" .!?")
    return any(template(t) == template(quote) and re.findall(r"\d+", t) != re.findall(r"\d+", quote)
               for t in texts)
