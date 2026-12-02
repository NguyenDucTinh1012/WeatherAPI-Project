import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowLeft, Heart } from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import useWeather from "../hooks/useWeather";
import CurrentWeather from "../components/CurrentWeather";
import AirQuality from "../components/AirQuality";
import LifestyleSuggestions from "../components/LifestyleSuggestions";
import WeatherAlerts from "../components/WeatherAlerts";
import ForecastList from "../components/ForecastList";
import SearchBar from "../components/SearchBar";
import WeatherDetails from "../components/WeatherDetails";
import HourlyForecast from "../components/HourlyForecast";
import {
  getFavoriteCities,
  isFavoriteCity,
  toggleFavoriteCity,
} from "../utils/favoriteCities";

const TemperatureChart = lazy(
  () => import("../components/TemperatureChart"),
);
const PrecipitationChart = lazy(
  () => import("../components/PrecipitationChart"),
);

function WeatherCitySearch({ city, loading, onSearch }) {
  const [searchTerm, setSearchTerm] = useState(city);

  return (
    <SearchBar
      city={searchTerm}
      setCity={setSearchTerm}
      onSearch={onSearch}
      loading={loading}
    />
  );
}

function WeatherDetailsPage() {
  const { city: routeCity } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const city = routeCity || "Hanoi";
  const latitude = Number(searchParams.get("lat"));
  const longitude = Number(searchParams.get("lon"));
  const address = searchParams.get("address");
  const country = searchParams.get("country");
  const source = searchParams.get("source");
  const [favorites, setFavorites] = useState(getFavoriteCities);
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
    if (
      Number.isFinite(latitude)
      && Number.isFinite(longitude)
      && searchParams.has("lat")
      && searchParams.has("lon")
    ) {
      void searchByLocation(latitude, longitude, {
        name: city,
        address,
        country,
        source,
      });
      return;
    }

    void searchCity(city);
  }, [
    address,
    city,
    country,
    source,
    latitude,
    longitude,
    searchByLocation,
    searchCity,
    searchParams,
  ]);

  const navigateToCity = (cityName) => {
    const normalizedCity = cityName.trim();
    if (normalizedCity) {
      navigate(`/weather-details/${encodeURIComponent(normalizedCity)}`);
    }
  };

  const favoriteCity = currentWeather
    ? {
        name: currentWeather.searchText || currentWeather.city,
        address: currentWeather.address,
        country: currentWeather.country,
        latitude: currentWeather.latitude,
        longitude: currentWeather.longitude,
        source: currentWeather.locationSource,
      }
    : routeCity || city;
  const isFavorite = isFavoriteCity(favorites, favoriteCity);
  const toggleFavorite = () => {
    setFavorites(toggleFavoriteCity(favoriteCity, favorites));
  };

  return (
    <div className="page-content weather-page">
      <div className="weather-page-heading weather-detail-page-heading">
        <div>
          <p className="weather-page-eyebrow">Thông tin thời tiết chi tiết</p>
          <h1 className="page-title">
            Thời tiết tại {currentWeather?.city || city}
          </h1>
          <p className="page-description">
            Thời tiết hiện tại, dự báo ngắn hạn và xu hướng trong 7 ngày tới.
          </p>
        </div>
        <div className="weather-detail-actions">
          <Link className="weather-detail-back-link" to="/cities">
            <ArrowLeft size={16} />
            Danh sách thành phố
          </Link>
          {currentWeather && (
            <button
              className={`save-city-button ${isFavorite ? "saved" : ""}`}
              type="button"
              onClick={toggleFavorite}
              aria-pressed={isFavorite}
            >
              <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
              {isFavorite ? "Đã yêu thích" : "Lưu thành phố"}
            </button>
          )}
        </div>
      </div>

      <WeatherCitySearch
        key={`search-${city}`}
        city={city}
        onSearch={navigateToCity}
        loading={loading}
      />

      {loading && (
        <p className="weather-inline-status" role="status">
          Đang tải thời tiết cho {city}...
        </p>
      )}
      {error && (
        <p className="weather-error-banner" role="alert">
          {error}
        </p>
      )}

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
      {forecast.length > 0 && (
        <Suspense
          fallback={
            <p className="weather-inline-status">Đang tải biểu đồ dự báo...</p>
          }
        >
          <TemperatureChart forecasts={forecast} />
          <PrecipitationChart forecasts={forecast} />
        </Suspense>
      )}
      <ForecastList
        key={`forecast-${currentWeather?.city || city}`}
        forecasts={forecast}
        title={`Dự báo 7 ngày tại ${currentWeather?.city || city}`}
        locationSource={currentWeather?.locationSource}
      />
    </div>
  );
}

export default WeatherDetailsPage;
