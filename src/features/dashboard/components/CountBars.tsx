import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { RAINBOW_STOPS } from '../../../styles/rainbow';

export interface CountRow {
  label: string;
  count: number;
  /** Biến màu trong tokens.css, hoặc 'rainbow'. */
  color: string;
}

const RAINBOW_ID = 'dashboard-rainbow';
const ROW_HEIGHT = 34;
const TEXT = { fill: 'var(--color-ink)', fontSize: 15, fontWeight: 700 };

/** Thanh ngang, số ghi ngay cuối thanh nên không cần trục số hay chú giải. */
export function CountBars({ label, rows }: { label: string; rows: CountRow[] }) {
  const summary = rows.map((row) => `${row.label} ${row.count}`).join(', ');
  return (
    <div role="img" aria-label={`${label}: ${summary}`}>
      <ResponsiveContainer width="100%" height={rows.length * ROW_HEIGHT}>
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 0, right: 40, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <defs>
            <linearGradient id={RAINBOW_ID}>
              {RAINBOW_STOPS.map((color, index) => (
                <stop key={color} offset={index / (RAINBOW_STOPS.length - 1)} stopColor={color} />
              ))}
            </linearGradient>
          </defs>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis
            type="category"
            dataKey="label"
            width={100}
            interval={0}
            axisLine={false}
            tickLine={false}
            tick={TEXT}
          />
          {/* minPointSize: Recharts bỏ luôn con số khi thanh dài 0, mà số 0 cũng cần hiện. */}
          <Bar
            dataKey="count"
            barSize={18}
            radius={[0, 4, 4, 0]}
            minPointSize={0.01}
            isAnimationActive={false}
          >
            {rows.map((row) => (
              <Cell
                key={row.label}
                fill={row.color === 'rainbow' ? `url(#${RAINBOW_ID})` : row.color}
              />
            ))}
            <LabelList dataKey="count" position="right" {...TEXT} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
