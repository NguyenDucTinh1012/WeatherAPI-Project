import { useEffect, useState } from "react";
import { ArrowRight, Heart, MapPin, Thermometer } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getAirQualityByCoordinates,
  getCurrentWeather,
  getCurrentWeatherByCoordinates,
} from "../Services/weatherService";
import AirQuality from "../components/AirQuality";
import { formatTemperature, getWeatherIcon } from "../utils/weatherUtils";
import useTemperatureUnit from "../hooks/useTemperatureUnit";
import {
  getFavoriteCities,
  favoriteCityKey,
  toggleFavoriteCity,
} from "../utils/favoriteCities";

function Favorites() {
  const { unit } = useTemperatureUnit();
  const [favoriteCities, setFavoriteCities] = useState(getFavoriteCities);
  const [weatherByCity, setWeatherByCity] = useState([]);
  const [loading, setLoading] = useState(
    () => getFavoriteCities().length > 0,
  );

  useEffect(() => {
    let isCurrent = true;

    if (favoriteCities.length === 0) {
      return undefined;
    }

    const loadFavorite = async (city) => {
      let weather = null;
      let error = "";
      let airQuality = null;
      let airQualityError = "";

      try {
        weather = Number.isFinite(city.latitude) && Number.isFinite(city.longitude)
          ? await getCurrentWeatherByCoordinates(city.latitude, city.longitude)
          : await getCurrentWeather(city.name);
      } catch (requestError) {
        error = requestError instanceof Error
          ? requestError.message
          : String(requestError);
      }

      const latitude = Number.isFinite(city.latitude)
        ? city.latitude
        : weather?.latitude;
      const longitude = Number.isFinite(city.longitude)
        ? city.longitude
        : weather?.longitude;

      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        try {
          airQuality = await getAirQualityByCoordinates(latitude, longitude);
        } catch (requestError) {
          airQualityError = requestError instanceof Error
            ? requestError.message
            : String(requestError);
        }
      }

      return { city, weather, error, airQuality, airQualityError };
    };

    Promise.all(favoriteCities.map(loadFavorite)).then((results) => {
      if (!isCurrent) {
        return;
      }

      setWeatherByCity(results);
      setLoading(false);
    });

    return () => {
      isCurrent = false;
    };
  }, [favoriteCities]);

  const removeFavorite = (city) => {
    const updatedCities = toggleFavoriteCity(city, favoriteCities);
    setFavoriteCities(updatedCities);
    setLoading(updatedCities.length > 0);
  };

  return (
    <div className="page-content weather-page">
      <div className="weather-page-heading">
        <div>
          <p className="weather-page-eyebrow">Bộ sưu tập của bạn</p>
          <h1 className="page-title">Favorite Cities</h1>
          <p className="page-description">
            Theo dõi nhanh thời tiết tại những thành phố bạn quan tâm.
          </p>
        </div>
        <div className="favorites-count">
          <Heart size={17} fill="currentColor" />
          <span>{favoriteCities.length} thành phố</span>
        </div>
      </div>

      {favoriteCities.length === 0 ? (
        <section className="weather-empty-state">
          <div className="weather-empty-icon">
            <Heart size={28} />
          </div>
          <h2>Chưa có thành phố yêu thích</h2>
          <p>
            Lưu những thành phố bạn thường theo dõi để xem thời tiết ở đây.
          </p>
          <Link className="primary-button weather-action-link" to="/cities">
            Khám phá thành phố <ArrowRight size={17} />
          </Link>
        </section>
      ) : (
        <>
          {loading && (
            <p className="weather-inline-status" role="status">
              Đang cập nhật thời tiết...
            </p>
          )}
          <div className="favorite-city-grid">
            {favoriteCities.map((city) => {
              const weatherResult = weatherByCity.find(
                (result) =>
                  favoriteCityKey(result.city) === favoriteCityKey(city),
              );
              const weather = weatherResult?.weather;
              const error = weatherResult?.error;

              return (
                <article
                  className="favorite-city-card"
                  key={favoriteCityKey(city)}
                >
                  <div className="favorite-city-card-heading">
                    <div className="favorite-city-name">
                      <MapPin size={17} />
                      <div>
                        <h2>{city.name}</h2>
                        {weather?.country && <p>{weather.country}</p>}
                        {city.address && <p>{city.address}</p>}
                        {city.source === "OpenStreetMap" && (
                          <a
                            className="weather-location-attribution"
                            href="https://www.openstreetmap.org/copyright"
                          >
                            © OpenStreetMap contributors
                          </a>
                        )}
                        {city.source === "GeoNames" && (
                          <a
                            className="weather-location-attribution"
                            href="https://www.geonames.org/"
                          >
                            GeoNames
                          </a>
                        )}
                      </div>
                    </div>
                    <button
                      className="icon-action-button is-favorite"
                      type="button"
                      onClick={() => removeFavorite(city)}
                      aria-label={`Bỏ yêu thích ${city.name}`}
                      title="Bỏ khỏi yêu thích"
                    >
                      <Heart size={19} fill="currentColor" />
                    </button>
                  </div>

                  {weather ? (
                    <div className="favorite-weather">
                      <div>
                        <p className="favorite-weather-description">
                          {weather.description}
                        </p>
                        <p className="favorite-weather-temperature">
                          {formatTemperature(weather.temperature, unit)}
                        </p>
                        <p className="favorite-feels-like">
                          <Thermometer size={14} />
                          Cảm giác như{" "}
                          {formatTemperature(weather.feelsLike, unit)}
                        </p>
                      </div>
                      <img
                        src={getWeatherIcon(weather.icon)}
                        alt={weather.description}
                      />
                    </div>
                  ) : (
                    <p
                      className={
                        error ? "weather-card-error" : "weather-inline-status"
                      }
                    >
                      {error || "Đang tải thời tiết..."}
                    </p>
                  )}

                  {weatherResult && (
                    <AirQuality
                      airQuality={weatherResult.airQuality}
                      loading={false}
                      error={weatherResult.airQualityError}
                    />
                  )}
                </article>
              );
            })}
          </div>
          <Link className="text-action-link" to="/cities">
            Thêm thành phố khác <ArrowRight size={16} />
          </Link>
        </>
      )}
    </div>
  );
}

export default Favorites;
