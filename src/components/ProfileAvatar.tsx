"use client";

import { useState } from "react";
import { cx } from "@/lib/utils";

export default function ProfileAvatar({ name, photoUrl, className, label }: {
  name: string;
  photoUrl?: string | null;
  className?: string;
  label?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => Array.from(part)[0]).join("").toLocaleUpperCase("fr") || "É";
  return <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
    className={cx("flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br from-indigo-500 to-purple-600 font-bold text-white", className)}>
    {photoUrl && photoUrl !== failedUrl
      ? <img src={photoUrl} alt="" className="size-full object-cover" onError={() => setFailedUrl(photoUrl)} />
      : initials}
  </div>;
}
