import type { CareType } from "@/shared/constants";

const PLACEHOLDER: Record<CareType, string> = {
  pele: "🧴",
  cabelo: "💆",
  corpo: "🛁",
  unhas: "💅",
  outro: "✨",
};

const SIZES = {
  sm: "h-12 w-12 text-xl",
  md: "h-16 w-16 text-2xl",
  lg: "h-28 w-28 text-5xl sm:h-32 sm:w-32",
} as const;

/** Foto do produto, ou um ícone da categoria quando não há imagem. */
export function ProductImage({
  src,
  category,
  size = "md",
}: {
  src: string | null;
  category: CareType;
  size?: keyof typeof SIZES;
}) {
  const box = `${SIZES[size]} shrink-0 rounded-xl`;
  if (!src) {
    return (
      <div className={`${box} flex items-center justify-center bg-rose-50`} aria-hidden="true">
        {PLACEHOLDER[category]}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- imagens de qualquer site https
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`${box} border border-stone-100 bg-white object-contain p-1`}
    />
  );
}
