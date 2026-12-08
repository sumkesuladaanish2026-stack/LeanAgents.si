export const BRAND_LOGO_URL = "/assets/aistudio/download_feb7d1e7.jpg";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  withWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "md",
  withWordmark = true,
  className = "",
}: BrandLogoProps) {
  const boxSize =
    size === "sm"
      ? "w-8 h-8"
      : size === "lg"
        ? "w-12 h-12"
        : "w-9 h-9";

  const textSize =
    size === "sm"
      ? "text-base"
      : size === "lg"
        ? "text-2xl"
        : "text-lg";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`${boxSize} rounded-lg bg-[#FFFFFF] border border-[#E2E6EA] flex items-center justify-center overflow-hidden shrink-0`}
      >
        <img
          src={BRAND_LOGO_URL}
          alt="leanagents.si isometric puzzle cube logo"
          className="w-full h-full object-cover scale-150 mix-blend-multiply"
        />
      </span>
      {withWordmark && (
        <span
          className={`font-display ${textSize} font-extrabold tracking-tight text-[#14181C] whitespace-nowrap`}
        >
          leanagents<span className="text-[#E84525]">.si</span>
        </span>
      )}
    </span>
  );
}
