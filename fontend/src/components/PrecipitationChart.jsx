import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate } from "../utils/weatherUtils";

function PrecipitationTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="temperature-chart-tooltip">
      <p>{formatDate(label)}</p>
      {payload.map((item) => (
        <div className="temperature-tooltip-row" key={item.dataKey}>
          <span
            className="temperature-tooltip-dot"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.name}</span>
          <strong>
            {Number(item.value).toFixed(item.dataKey === "rainAmount" ? 1 : 0)}
            {item.dataKey === "rainAmount" ? " mm" : "%"}
          </strong>
        </div>
      ))}
    </div>
  );
}

function PrecipitationChart({ forecasts }) {
  if (!forecasts?.length) {
    return null;
  }

  return (
    <section className="temperature-chart-panel precipitation-chart-panel">
      <div className="temperature-chart-heading">
        <div>
          <p className="weather-page-eyebrow">Mưa theo ngày</p>
          <h2>Lượng mưa dự kiến</h2>
        </div>
        <p>mm / ngày</p>
      </div>
      <div
        className="temperature-chart"
        role="img"
        aria-label={`Biểu đồ lượng mưa và khả năng mưa trong ${forecasts.length} ngày tới`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={forecasts}
            margin={{ top: 12, right: 8, bottom: 4, left: -12 }}
          >
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="4 5"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(date) =>
                new Date(date).toLocaleDateString("vi-VN", {
                  weekday: "short",
                  day: "numeric",
                })
              }
              tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis
              yAxisId="rain"
              allowDecimals
              tickFormatter={(amount) => `${amount} mm`}
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <YAxis
              yAxisId="probability"
              orientation="right"
              domain={[0, 100]}
              tickFormatter={(probability) => `${probability}%`}
              tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <Tooltip
              content={<PrecipitationTooltip />}
              cursor={{ fill: "var(--surface-hover)" }}
            />
            <Bar
              yAxisId="rain"
              dataKey="rainAmount"
              name="Lượng mưa"
              fill="#38bdf8"
              radius={[5, 5, 0, 0]}
              maxBarSize={38}
            />
            <Line
              yAxisId="probability"
              type="monotone"
              dataKey="precipitationProbability"
              name="Khả năng mưa"
              stroke="#fb7185"
              strokeWidth={2.5}
              dot={{ r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default PrecipitationChart;
