// Galereya skeleti: turli o'lchamdagi bloklar (haqiqiy to'rning ko'rinishiga yaqin).
const BLOCKS = [18, 12, 15, 21, 13, 17, 11, 16, 20, 14];

export default function GalleryLoading() {
  return (
    <div className="px-0 pb-16 pt-8 sm:px-3" aria-busy="true">
      <div className="mx-4 mb-8 h-6 w-72 max-w-full animate-pulse bg-soft sm:mx-0" />
      <div className="flex flex-wrap gap-1.5">
        {BLOCKS.map((w, i) => (
          <div key={i} className="h-[13rem] animate-pulse bg-soft" style={{ flex: `${w} 1 ${w * 0.8}rem` }} />
        ))}
      </div>
    </div>
  );
}
