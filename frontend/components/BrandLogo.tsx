import Link from "next/link";

interface BrandLogoProps {
  dark?: boolean;
  compact?: boolean;
}

export function BrandLogo({ dark = false, compact = false }: BrandLogoProps) {
  const src = dark ? "/trivana-logo-dark.png" : "/trivana-logo-light.png";

  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 group focus:outline-none shrink-0"
      aria-label="TRIVANA Home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="TRIVANA"
        className={`${compact ? "h-7" : "h-8 sm:h-9"} w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
      />
    </Link>
  );
}
