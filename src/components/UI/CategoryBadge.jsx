import { Trees, Recycle, Droplets, Sun, Sprout } from 'lucide-react';

const CATEGORY_ICONS = {
  'Tree Plantation': Trees,
  'Waste Management': Recycle,
  'Water Conservation': Droplets,
  'Renewable Energy': Sun,
  Biodiversity: Sprout,
};

export default function CategoryBadge({ category }) {
  const Icon = CATEGORY_ICONS[category] || Sprout;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8E4] bg-[#F7F9F7] px-2.5 py-1 text-xs font-medium text-[#202B25]">
      <Icon className="h-3.5 w-3.5 text-[#18794E]" />
      {category}
    </span>
  );
}
