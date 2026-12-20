"use client";

import { useState } from "react";
import { FALLBACK_SVG } from "@/lib/images";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

export function SafeImage({
  src,
  alt,
  className = "w-full h-full object-cover",
  loading = "lazy",
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const effectiveSrc = !src || failed ? FALLBACK_SVG : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={effectiveSrc}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
