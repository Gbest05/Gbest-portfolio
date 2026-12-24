import Image from "next/image";

interface BrandLogoProps {
  hasLogoAsset: boolean;
}

/**
 * Renders the authoritative GBEST logo from public/assets/gbest-logo.webp
 * while preserving its exact proportions and colours.
 * When the asset has not yet been supplied, displays a restrained typographic
 * label rather than inventing or generating a replacement logo mark.
 */
export function BrandLogo({ hasLogoAsset }: BrandLogoProps) {
  if (hasLogoAsset) {
    return (
      <span className="inline-flex items-center">
        <Image
          src="/assets/gbest-logo.webp"
          alt="GBEST STUDIO"
          width={140}
          height={40}
          priority
          className="h-8 w-auto max-w-[140px] object-contain sm:h-9"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-baseline gap-2 select-none">
      <span className="font-display text-lg font-bold tracking-[-0.04em] text-foreground sm:text-xl">
        GBEST
      </span>
      <span className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
        STUDIO
      </span>
    </span>
  );
}
