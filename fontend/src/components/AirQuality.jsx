import { AlertTriangle, Wind } from "lucide-react";

const aqiLevels = {
  1: { label: "Tốt", guidance: "Chất lượng không khí tốt." },
  2: { label: "Khá", guidance: "Chất lượng không khí chấp nhận được." },
  3: { label: "Trung bình", guidance: "Người nhạy cảm nên hạn chế hoạt động ngoài trời." },
  4: { label: "Kém", guidance: "Hạn chế hoạt động ngoài trời kéo dài." },
  5: { label: "Rất kém", guidance: "Nên ở trong nhà và đóng cửa sổ." },
};

const pollutants = [
  ["pm2_5", "PM2.5"],
  ["pm10", "PM10"],
  ["o3", "O₃"],
  ["no2", "NO₂"],
  ["so2", "SO₂"],
  ["co", "CO"],
  ["no", "NO"],
  ["nh3", "NH₃"],
];

function AirQuality({ airQuality, loading, error }) {
  if (!airQuality && !loading && !error) {
    return null;
  }

  const level = airQuality ? aqiLevels[airQuality.aqi] : null;
  const isHighPollution = airQuality?.aqi >= 4;

  return (
    <section className="air-quality-section" aria-label="Chất lượng không khí">
      <div className="air-quality-heading">
        <div>
          <h2>Chất lượng không khí</h2>
          <p>Chỉ số AQI và nồng độ các chất ô nhiễm (µg/m³)</p>
        </div>
        <Wind size={22} aria-hidden="true" />
      </div>

      {loading && (
        <p className="air-quality-status" role="status">
          Đang tải dữ liệu chất lượng không khí...
        </p>
      )}

      {error && (
        <p className="air-quality-status air-quality-error" role="alert">
          {error}
        </p>
      )}

      {airQuality && level && (
        <>
          {isHighPollution && (
            <div
              className={`air-quality-warning air-quality-warning-${airQuality.aqi}`}
              role="alert"
            >
              <AlertTriangle size={21} aria-hidden="true" />
              <div>
                <strong>
                  {airQuality.aqi === 5
                    ? "Cảnh báo: Ô nhiễm không khí rất cao"
                    : "Cảnh báo: Ô nhiễm không khí cao"}
                </strong>
                <p>
                  {airQuality.aqi === 5
                    ? "Hạn chế tối đa ra ngoài; nếu cần, hãy đeo khẩu trang phù hợp và đóng cửa sổ."
                    : "Hạn chế hoạt động ngoài trời kéo dài, đặc biệt với trẻ em và người nhạy cảm."}
                </p>
              </div>
            </div>
          )}

          <div className={`air-quality-summary air-quality-level-${airQuality.aqi}`}>
            <div className="air-quality-index">
              <span>AQI</span>
              <strong>{airQuality.aqi}</strong>
            </div>
            <div>
              <h3>{level.label}</h3>
              <p>{level.guidance}</p>
            </div>
          </div>

          <div className="air-quality-grid">
            {pollutants.map(([key, label]) => (
              <div className="air-quality-pollutant" key={key}>
                <span>{label}</span>
                <strong>{airQuality[key].toFixed(1)}</strong>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default AirQuality;
