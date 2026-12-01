import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  convertTemperature,
  formatDate,
} from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";

function TemperatureTooltip({ active, payload, label, unit }) {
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
          <strong>{Math.round(Number(item.value))}°{unit}</strong>
        </div>
      ))}
    </div>
  );
}

function TemperatureChart({ forecasts }) {
  const { unit } = useTemperatureUnit();

  if (!forecasts?.length) {
    return null;
  }

  const chartData = forecasts.map((forecast) => ({
    ...forecast,
    temperature: convertTemperature(forecast.temperature, unit),
    minTemperature: convertTemperature(forecast.minTemperature, unit),
    maxTemperature: convertTemperature(forecast.maxTemperature, unit),
  }));

  return (
    <section className="temperature-chart-panel">
      <div className="temperature-chart-heading">
        <div>
          <p className="weather-page-eyebrow">Nhiệt độ theo ngày</p>
          <h2>Biểu đồ nhiệt độ</h2>
        </div>
        <p>Đơn vị: °{unit}</p>
      </div>
      <div
        className="temperature-chart"
        role="img"
        aria-label={`Biểu đồ nhiệt độ thấp nhất, trung bình và cao nhất trong ${forecasts.length} ngày, đơn vị độ ${unit === "C" ? "Celsius" : "Fahrenheit"}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 12, right: 12, bottom: 4, left: -12 }}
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
              domain={["dataMin - 2", "dataMax + 2"]}
              tickFormatter={(temperature) =>
                `${Math.round(temperature)}°${unit}`
              }
              tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <Tooltip
              content={<TemperatureTooltip unit={unit} />}
              labelFormatter={(date) => formatDate(date)}
              cursor={{ stroke: "var(--border)", strokeDasharray: "4 4" }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              height={34}
              iconType="circle"
              wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }}
            />
            <Line
              type="monotone"
              dataKey="maxTemperature"
              name="Cao nhất"
              stroke="#fb7185"
              strokeWidth={2.5}
              dot={{ r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              name="Trung bình"
              stroke="#8b7cff"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="minTemperature"
              name="Thấp nhất"
              stroke="#38bdf8"
              strokeWidth={2.5}
              dot={{ r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default TemperatureChart;
