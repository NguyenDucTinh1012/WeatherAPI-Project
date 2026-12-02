import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { CalendarDays, MapPin, Search, Sparkles } from "lucide-react";
import {
  getAirQualityByCoordinates,
  getForecastOverview,
  getForecastOverviewByCoordinates,
  searchLocations,
} from "../Services/weatherService";
import AirQuality from "../components/AirQuality";
import LifestyleSuggestions from "../components/LifestyleSuggestions";
import WeatherAlerts from "../components/WeatherAlerts";
import ForecastList from "../components/ForecastList";
import HourlyForecast from "../components/HourlyForecast";

const suggestedCities = ["Hanoi", "Da Nang", "Tokyo", "London"];
const TemperatureChart = lazy(
  () => import("../components/TemperatureChart"),
);
const PrecipitationChart = lazy(
  () => import("../components/PrecipitationChart"),
);

function Forecast() {
  const [city, setCity] = useState("Hanoi");
  const [forecastCity, setForecastCity] = useState("");
  const [forecastAddress, setForecastAddress] = useState("");
  const [forecastSource, setForecastSource] = useState("");
  const [forecasts, setForecasts] = useState([]);
  const [hourlyForecast, setHourlyForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [airQualityLoading, setAirQualityLoading] = useState(false);
  const [airQualityError, setAirQualityError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);
  const loadAirQuality = useCallback(async (lat, lon, activeRequestId) => {
    setAirQuality(null);
    setAirQualityLoading(true);
    setAirQualityError("");

    try {
      const result = await getAirQualityByCoordinates(lat, lon);
      if (activeRequestId === requestId.current) {
        setAirQuality(result);
      }
    } catch (requestError) {
      if (activeRequestId === requestId.current) {
        setAirQualityError(requestError.message);
      }
    } finally {
      if (activeRequestId === requestId.current) {
        setAirQualityLoading(false);
      }
    }
  }, []);

  const loadForecast = useCallback(async (cityName) => {
    const searchTerm = cityName.trim();
    if (!searchTerm) {
      setError("Nhập tên địa điểm để xem dự báo.");
      return;
    }

    const activeRequestId = ++requestId.current;
    setLoading(true);
    setError("");
    setAirQuality(null);
    setAirQualityLoading(false);
    setAirQualityError("");
    try {
      const locations = await searchLocations(searchTerm);
      if (!Array.isArray(locations) || locations.length === 0) {
        throw new Error(
          "Không tìm thấy địa điểm. Hãy thử nhập tên kèm xã/phường, huyện/quận và tỉnh/thành phố.",
        );
      }

      const location = locations[0];
      void loadAirQuality(
        location.latitude,
        location.longitude,
        activeRequestId,
      );
      const result = await getForecastOverviewByCoordinates(
        location.latitude,
        location.longitude,
      );
      if (activeRequestId !== requestId.current) {
        return;
      }

      setForecasts(Array.isArray(result?.daily) ? result.daily : []);
      setHourlyForecast(
        Array.isArray(result?.hourly) ? result.hourly : [],
      );
      setForecastCity(location.name);
      setForecastAddress(location.displayName);
      setForecastSource(location.source);
      setCity(searchTerm);
    } catch (requestError) {
      if (activeRequestId !== requestId.current) {
        return;
      }

      setForecasts([]);
      setHourlyForecast([]);
      setForecastCity("");
      setForecastAddress("");
      setForecastSource("");
      setError(requestError.message);
    } finally {
      if (activeRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [loadAirQuality]);

  useEffect(() => {
    const activeRequestId = ++requestId.current;

    getForecastOverview("Hanoi")
      .then((result) => {
        if (activeRequestId !== requestId.current) {
          return;
        }

        setForecasts(Array.isArray(result?.daily) ? result.daily : []);
        setHourlyForecast(
          Array.isArray(result?.hourly) ? result.hourly : [],
        );
        setForecastCity("Hanoi");
        setForecastAddress("");
        setForecastSource("");
        setCity("Hanoi");
      })
      .catch((requestError) => {
        if (activeRequestId !== requestId.current) {
          return;
        }

        setForecasts([]);
        setHourlyForecast([]);
        setForecastCity("");
        setForecastAddress("");
        setForecastSource("");
        setError(requestError.message);
      })
      .finally(() => {
        if (activeRequestId === requestId.current) {
          setLoading(false);
        }
      });

    searchLocations("Hanoi")
      .then((locations) => {
        if (activeRequestId !== requestId.current) {
          return;
        }

        const location = locations[0];
        if (location) {
          void loadAirQuality(
            location.latitude,
            location.longitude,
            activeRequestId,
          );
        }
      })
      .catch((requestError) => {
        if (activeRequestId === requestId.current) {
          setAirQualityError(requestError.message);
        }
      });

    return () => {
      if (activeRequestId === requestId.current) {
        requestId.current += 1;
      }
    };
  }, [loadAirQuality]);

  const handleSubmit = (event) => {
    event.preventDefault();
    void loadForecast(city);
  };

  return (
    <div className="page-content weather-page">
      <div className="weather-page-heading">
        <div>
          <p className="weather-page-eyebrow">
            <CalendarDays size={15} /> Lên kế hoạch cho những ngày tới
          </p>
          <h1 className="page-title">Weather Forecast</h1>
          <p className="page-description">
            Dự báo theo mốc 3 giờ và thời tiết 7 ngày cho thành phố bạn chọn.
          </p>
        </div>
      </div>

      <section className="forecast-search-panel">
        <div className="forecast-search-copy">
          <span className="forecast-search-icon">
            <Sparkles size={20} />
          </span>
          <div>
            <h2>Thời tiết ở đâu?</h2>
            <p>
              Tìm thôn, tổ dân phố, xã/phường hoặc thành phố kèm quận/huyện,
              tỉnh/thành phố; không nhập thông tin cá nhân hoặc số nhà.
            </p>
          </div>
        </div>
        <form className="forecast-search-form" onSubmit={handleSubmit}>
          <label className="forecast-search-input">
            <MapPin size={18} aria-hidden="true" />
            <input
              type="search"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Ví dụ: thôn ..., xã ..., huyện ..., tỉnh ..."
              aria-label="Địa điểm"
            />
          </label>
          <button type="submit" disabled={loading}>
            <Search size={17} />
            {loading ? "Đang tải..." : "Xem dự báo"}
          </button>
        </form>
        <div className="forecast-suggestions">
          <span>Thử nhanh:</span>
          {suggestedCities.map((suggestedCity) => (
            <button
              key={suggestedCity}
              type="button"
              onClick={() => void loadForecast(suggestedCity)}
              disabled={loading}
            >
              {suggestedCity}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <p className="weather-error-banner" role="alert">
          {error}
        </p>
      )}

      {loading && (
        <div className="forecast-loading-state" role="status">
          <span className="weather-loading-spinner" />
          <p>Đang tải dự báo cho {city}...</p>
        </div>
      )}

      <AirQuality
        airQuality={airQuality}
        loading={airQualityLoading}
        error={airQualityError}
      />
      <WeatherAlerts
        hourlyForecast={hourlyForecast}
        dailyForecast={forecasts}
      />

      {!loading && forecasts.length > 0 && (
        <>
          <section className="forecast-overview-card">
            <div className="forecast-overview-icon">
              <CalendarDays size={24} />
            </div>
            <div>
              <p className="weather-page-eyebrow">Dự báo 7 ngày</p>
              <h2>{forecastCity}</h2>
              <p>
                {forecastAddress ||
                  "Dữ liệu thời tiết giúp bạn chuẩn bị tốt hơn cho lịch trình sắp tới."}
              </p>
            </div>
            <span className="forecast-overview-badge">
              <span className="forecast-live-dot" />
              Đã cập nhật
            </span>
          </section>
          <Suspense
            fallback={
              <p className="weather-inline-status">Đang tải biểu đồ nhiệt độ...</p>
            }
          >
            <TemperatureChart forecasts={forecasts} />
            <PrecipitationChart forecasts={forecasts} />
          </Suspense>
          <HourlyForecast forecasts={hourlyForecast} />
          <LifestyleSuggestions
            weather={hourlyForecast[0]}
            hourlyForecast={hourlyForecast}
            dailyForecast={forecasts}
            airQuality={airQuality}
          />
          <ForecastList
            key={forecastCity}
            forecasts={forecasts}
            title={`Dự báo tại ${forecastCity}`}
            locationSource={forecastSource}
          />
        </>
      )}

      {!loading && !error && forecasts.length === 0 && (
        <div className="weather-empty-state forecast-empty-state">
          <div className="weather-empty-icon">
            <CalendarDays size={27} />
          </div>
          <h2>Chưa có dữ liệu dự báo</h2>
          <p>Hãy tìm một địa điểm để xem thời tiết trong 7 ngày tới.</p>
        </div>
      )}
    </div>
  );
}

export default Forecast;
