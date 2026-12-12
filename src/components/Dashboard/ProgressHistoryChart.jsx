import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { formatNumber } from '../../utils/projectUtils';

/**
 * Reusable month-by-month growth line/area chart.
 * - mode="dashboard": plots average completion % across tracked projects
 * - mode="project": plots achieved quantity over time with a target reference line
 */
export default function ProgressHistoryChart({
  data = [],
  mode = 'dashboard',
  unit = '',
  target = null,
  tableMissing = false,
}) {
  const isDashboard = mode === 'dashboard';
  const dataKey = isDashboard ? 'Progress' : 'Achieved';

  return (
    <div className="rounded-xl border border-[#E2E8E4] bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#202B25]">
            {isDashboard ? 'Monthly Growth Trend' : 'Progress Over Time'}
          </h2>
          <p className="text-xs text-[#78847D]">
            {isDashboard
              ? 'Average project completion percentage month-by-month from progress logs'
              : `Recorded ${unit || 'achievement'} milestones vs. target`}
          </p>
        </div>
      </div>

      {tableMissing ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-[#D3DDD7] bg-[#F7F9F7] px-4 text-center">
          <p className="text-sm font-medium text-[#202B25]">
            Progress history table not initialized yet
          </p>
          <p className="mt-1 max-w-md text-xs text-[#78847D]">
            Run <code className="rounded bg-white px-1.5 py-0.5 border border-[#E2E8E4]">supabase/progress_logs.sql</code> in your Supabase SQL Editor to enable month-by-month growth tracking.
          </p>
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-[#D3DDD7] bg-[#F7F9F7] px-4 text-center text-sm text-[#78847D]">
          {isDashboard
            ? 'No progress logs recorded yet. Log updates on a project to see monthly growth.'
            : 'No progress updates logged for this project yet.'}
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
              <defs>
                <linearGradient id={`vanaGrowth-${mode}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#18794E" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#18794E" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
              <XAxis
                dataKey={isDashboard ? 'month' : 'label'}
                tick={{ fill: '#78847D', fontSize: 11 }}
                axisLine={{ stroke: '#E2E8E4' }}
                tickLine={false}
              />
              <YAxis
                domain={isDashboard ? [0, 100] : [0, target ? 'auto' : 'auto']}
                unit={isDashboard ? '%' : ''}
                tick={{ fill: '#78847D', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [
                  isDashboard
                    ? `${value}%`
                    : `${formatNumber(value)} ${unit}`.trim(),
                  isDashboard ? 'Avg Completion' : 'Achieved',
                ]}
                labelFormatter={(label, payload) => {
                  const note = payload?.[0]?.payload?.note;
                  const tracked = payload?.[0]?.payload?.projectsTracked;
                  if (isDashboard && tracked) {
                    return `${label} (${tracked} project${tracked === 1 ? '' : 's'})`;
                  }
                  return note ? `${label} — ${note}` : label;
                }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E2E8E4',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#202B25',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
                }}
              />
              {!isDashboard && Number(target) > 0 && (
                <ReferenceLine
                  y={Number(target)}
                  stroke="#124D36"
                  strokeDasharray="5 5"
                  label={{
                    value: `Target (${formatNumber(target)})`,
                    position: 'insideTopRight',
                    fill: '#124D36',
                    fontSize: 11,
                  }}
                />
              )}
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke="#18794E"
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#vanaGrowth-${mode})`}
                dot={{ r: 4, fill: '#18794E', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6, fill: '#124D36', strokeWidth: 2, stroke: '#FFFFFF' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
