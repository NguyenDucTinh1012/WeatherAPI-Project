import { useState } from "react";
import { MapPin, Radar as RadarIcon, Search } from "lucide-react";
import RadarMap from "../components/RadarMap";
import WeatherOfficialLinks from "../components/WeatherOfficialLinks";
import WindyMap from "../components/WindyMap";
import { searchLocations } from "../Services/weatherService";

const mapLayers = [
  {
    id: "radar",
    label: "Radar mưa",
    description: "Ảnh radar mưa gần nhất trong khoảng 2 giờ qua",
    eyebrow: "Cập nhật khoảng 10 phút/lần",
  },
  {
    id: "wind",
    label: "Gió",
    overlay: "wind",
    description: "Bản đồ gió và dự báo theo mô hình ECMWF",
    eyebrow: "Dự báo theo mô hình ECMWF",
  },
  {
    id: "rain",
    label: "Mưa",
    overlay: "rain",
    description: "Dự báo mưa theo mô hình ECMWF",
    eyebrow: "Dự báo theo mô hình ECMWF",
  },
  {
    id: "waves",
    label: "Sóng",
    overlay: "waves",
    description: "Dự báo sóng biển theo mô hình ECMWF",
    eyebrow: "Dự báo theo mô hình ECMWF",
  },
  {
    id: "thunder",
    label: "Dông / sét",
    overlay: "thunder",
    description: "Mật độ sét dự báo, không phải dữ liệu sét trực tiếp",
    eyebrow: "Dự báo theo mô hình ECMWF",
  },
  {
    id: "clouds",
    label: "Mây",
    overlay: "clouds",
    description: "Độ phủ mây dự báo theo mô hình ECMWF",
    eyebrow: "Dự báo theo mô hình ECMWF",
  },
];

const defaultLocation = {
  name: "Hanoi",
  latitude: 21.0285,
  longitude: 105.8542,
};

function Radar() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(defaultLocation);
  const [selectedLayer, setSelectedLayer] = useState("radar");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const activeLayer = mapLayers.find((layer) => layer.id === selectedLayer);

  const handleSearch = async (event) => {
    event.preventDefault();
    const searchTerm = query.trim();
    if (!searchTerm) {
      setError("Nhập địa điểm để xem radar.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const results = await searchLocations(searchTerm);
      if (!Array.isArray(results) || results.length === 0) {
        throw new Error("Không tìm thấy địa điểm phù hợp.");
      }

      const result = results[0];
      setLocation({
        name: result.displayName || result.name,
        latitude: result.latitude,
        longitude: result.longitude,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content weather-page">
      <div className="weather-page-heading">
        <div>
          <p className="weather-page-eyebrow">
            <RadarIcon size={16} /> {activeLayer.eyebrow}
          </p>
          <h1 className="page-title">Radar & bản đồ thời tiết</h1>
          <p className="page-description">
            {activeLayer.description} tại {location.name}.
          </p>
        </div>
      </div>

      <form className="radar-search-form" onSubmit={handleSearch}>
        <label>
          <MapPin size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nhập tên thành phố hoặc địa điểm"
            aria-label="Địa điểm xem radar"
          />
        </label>
        <button type="submit" disabled={loading}>
          <Search size={17} />
          {loading ? "Đang tìm..." : "Xem radar"}
        </button>
      </form>

      {error && (
        <p className="weather-error-banner" role="alert">
          {error}
        </p>
      )}

      <div className="radar-layer-switcher" role="group" aria-label="Lớp bản đồ thời tiết">
        {mapLayers.map((layer) => (
          <button
            key={layer.id}
            className={selectedLayer === layer.id ? "is-selected" : ""}
            type="button"
            aria-pressed={selectedLayer === layer.id}
            onClick={() => setSelectedLayer(layer.id)}
          >
            {layer.label}
          </button>
        ))}
      </div>

      {selectedLayer === "radar" ? (
        <RadarMap
          latitude={location.latitude}
          longitude={location.longitude}
        />
      ) : (
        <WindyMap
          latitude={location.latitude}
          longitude={location.longitude}
          overlay={activeLayer.overlay}
        />
      )}

      <p className="radar-disclaimer">
        Radar mưa lấy từ RainViewer; các lớp gió, mưa, sóng, mây và dông/sét
        là dự báo của Windy theo mô hình ECMWF. Lớp dông/sét không phải dữ liệu
        sét trực tiếp. Các nguồn này không thay thế cảnh báo chính thức của cơ
        quan khí tượng.
      </p>
      <WeatherOfficialLinks />
    </div>
  );
}

export default Radar;
