import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { CATEGORY_COLORS, PROJECT_CATEGORIES } from '../../utils/projectUtils';

export default function CategoryDistributionChart({ projects }) {
  const counts = PROJECT_CATEGORIES.map((category) => ({
    name: category,
    value: projects.filter((p) => p.category === category).length,
  })).filter((item) => item.value > 0);

  return (
    <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#202B25]">
          Environmental Project Categories
        </h2>
        <p className="text-xs text-[#78847D]">Distribution of initiatives across focus areas</p>
      </div>

      {counts.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#78847D]">
          No category data available yet.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={counts}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={88}
                paddingAngle={3}
              >
                {counts.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={CATEGORY_COLORS[entry.name] || '#18794E'}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [`${value} project${value === 1 ? '' : 's'}`, 'Count']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8E4',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#202B25',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
