import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatNumber } from '../../utils/projectUtils';

export default function ProgressComparisonChart({ projects }) {
  const chartData = projects.slice(0, 8).map((project) => ({
    name: project.name.length > 16 ? `${project.name.slice(0, 16)}…` : project.name,
    fullName: project.name,
    unit: project.unit,
    Target: Number(project.target || 0),
    Achieved: Number(project.achieved || 0),
  }));

  return (
    <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#202B25]">
          Target vs. Achievement by Project
        </h2>
        <p className="text-xs text-[#78847D]">
          Project-wise comparison of target goals and achieved impact
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-[#78847D]">
          No project data available to display.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#78847D', fontSize: 11 }}
                axisLine={{ stroke: '#E2E8E4' }}
                tickLine={false}
                interval={0}
                angle={-15}
                textAnchor="end"
                height={52}
              />
              <YAxis
                tick={{ fill: '#78847D', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value, name, item) => [
                  `${formatNumber(value)} ${item?.payload?.unit || ''}`.trim(),
                  name,
                ]}
                labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || ''}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8E4',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#202B25',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Target" fill="#B9DCC7" radius={[5, 5, 0, 0]} maxBarSize={28} />
              <Bar dataKey="Achieved" fill="#18794E" radius={[5, 5, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
