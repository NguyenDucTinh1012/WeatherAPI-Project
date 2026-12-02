
import { useEffect, useState } from "react";
import useWeather from "../hooks/useWeather";
import SearchBar from "../components/SearchBar";
import CurrentWeather from "../components/CurrentWeather";
import WeatherDetails from "../components/WeatherDetails";
import AirQuality from "../components/AirQuality";
import LifestyleSuggestions from "../components/LifestyleSuggestions";
import WeatherAlerts from "../components/WeatherAlerts";
import ForecastList from "../components/ForecastList";
import HourlyForecast from "../components/HourlyForecast";

function Dashboard() {
  const [city, setCity] = useState("Hanoi");
  const [locationError, setLocationError] = useState("");
  const {
    currentWeather,
    airQuality,
    airQualityLoading,
    airQualityError,
    forecast,
    hourlyForecast,
    loading,
    error,
    searchCity,
    searchByLocation,
  } = useWeather();
  useEffect(() => {
    searchCity("Hanoi");
  }, [searchCity]);

  const searchCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Trình duyệt này không hỗ trợ xác định vị trí.");
      return;
    }

    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        void searchByLocation(coords.latitude, coords.longitude);
      },
      (locationRequestError) => {
        const messageByCode = {
          1: "Bạn chưa cấp quyền truy cập vị trí.",
          2: "Không thể xác định vị trí hiện tại.",
          3: "Yêu cầu xác định vị trí đã hết thời gian chờ.",
        };
        setLocationError(
          messageByCode[locationRequestError.code] ||
            "Không thể lấy vị trí hiện tại.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  return (
    <div className="page-content">
      <h1 className="page-title">Weather Dashboard</h1>
      <p className="page-description">
        Tổng quan thời tiết hiện tại của bạn.
      </p>

      <SearchBar
        city={city}
        setCity={setCity}
        onSearch={searchCity}
        onLocate={searchCurrentLocation}
        loading={loading}
      />

      {loading && <p className="status-message">Đang tải dữ liệu thời tiết...</p>}
      {error && <p className="status-message">{error}</p>}
      {locationError && <p className="status-message">{locationError}</p>}

      <CurrentWeather weather={currentWeather} />
      <WeatherDetails
        weather={currentWeather && {
          ...currentWeather,
          uvIndex: hourlyForecast[0]?.uvIndex,
          dewPoint: hourlyForecast[0]?.dewPoint,
        }}
        pressureTrendHpa={hourlyForecast.length > 1
          ? hourlyForecast[1].surfacePressureHpa
            - hourlyForecast[0].surfacePressureHpa
          : null}
      />
      <AirQuality
        airQuality={airQuality}
        loading={airQualityLoading}
        error={airQualityError}
      />
      <WeatherAlerts
        hourlyForecast={hourlyForecast}
        dailyForecast={forecast}
      />
      <LifestyleSuggestions
        weather={currentWeather}
        hourlyForecast={hourlyForecast}
        dailyForecast={forecast}
        airQuality={airQuality}
      />
      <HourlyForecast forecasts={hourlyForecast} />
      <ForecastList
        key={currentWeather?.city || "forecast"}
        forecasts={forecast}
      />
    </div>
  );
}

export default Dashboard;
