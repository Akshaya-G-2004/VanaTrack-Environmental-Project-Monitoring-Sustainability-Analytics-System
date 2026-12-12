export default function ProgressBar({ percentage, showLabel = true }) {
  const safePercent = Math.max(0, Math.min(100, Number(percentage) || 0));

  return (
    <div className="flex items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E6ECE8]">
        <div
          className="h-full rounded-full bg-[#18794E] transition-all duration-300"
          style={{ width: `${safePercent}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-11 text-right text-xs font-semibold tabular-nums text-[#202B25]">
          {safePercent}%
        </span>
      )}
    </div>
  );
}
