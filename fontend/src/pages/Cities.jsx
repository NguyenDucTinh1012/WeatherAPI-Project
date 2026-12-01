import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Heart, MapPin, Search, Sparkles } from "lucide-react";
import { searchLocations } from "../Services/weatherService";
import {
  getFavoriteCities,
  isFavoriteCity,
  toggleFavoriteCity,
} from "../utils/favoriteCities";

const cities = [
  {
    name: "Hanoi",
    country: "Việt Nam",
    region: "Việt Nam",
    description: "Phố cổ và nhịp sống thủ đô",
    art: "hanoi",
  },
  {
    name: "Da Nang",
    country: "Việt Nam",
    region: "Việt Nam",
    description: "Thành phố biển miền Trung",
    art: "coast",
  },
  {
    name: "Ho Chi Minh City",
    country: "Việt Nam",
    region: "Việt Nam",
    description: "Năng động giữa lòng phương Nam",
    art: "saigon",
  },
  {
    name: "Tokyo",
    country: "Nhật Bản",
    region: "Châu Á",
    description: "Nơi giao thoa truyền thống và hiện đại",
    art: "tokyo",
  },
  {
    name: "Seoul",
    country: "Hàn Quốc",
    region: "Châu Á",
    description: "Sắc màu văn hóa bên sông Hàn",
    art: "seoul",
  },
  {
    name: "Bangkok",
    country: "Thái Lan",
    region: "Châu Á",
    description: "Thành phố không bao giờ ngủ",
    art: "bangkok",
  },
  {
    name: "Singapore",
    country: "Singapore",
    region: "Châu Á",
    description: "Đảo quốc xanh và hiện đại",
    art: "singapore",
  },
  {
    name: "Paris",
    country: "Pháp",
    region: "Châu Âu",
    description: "Kinh đô ánh sáng bên dòng Seine",
    art: "paris",
  },
  {
    name: "London",
    country: "Vương quốc Anh",
    region: "Châu Âu",
    description: "Di sản cổ điển giữa đô thị hiện đại",
    art: "london",
  },
  {
    name: "Sydney",
    country: "Úc",
    region: "Châu Đại Dương",
    description: "Nắng biển và nhịp sống ngoài trời",
    art: "sydney",
  },
];

function Cities() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState(getFavoriteCities);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [locationResults, setLocationResults] = useState([]);

  const visibleCities = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase();

    if (!searchTerm) {
      return cities;
    }

    return cities.filter((city) =>
      `${city.name} ${city.country} ${city.region}`
        .toLocaleLowerCase()
        .includes(searchTerm),
    );
  }, [query]);

  const showWeather = (city) => {
    navigate(`/weather-details/${encodeURIComponent(city)}`);
  };

  const showWeatherAtLocation = (location) => {
    const params = new URLSearchParams({
      lat: String(location.latitude),
      lon: String(location.longitude),
      address: location.displayName,
      country: location.country,
      source: location.source,
    });
    navigate(
      `/weather-details/${encodeURIComponent(location.name)}?${params.toString()}`,
    );
  };

  const searchCity = async (event) => {
    event.preventDefault();
    const city = query.trim();

    if (!city) {
      setError("Nhập địa điểm bạn muốn tìm.");
      return;
    }

    setError("");
    setLocationResults([]);
    setIsSearching(true);
    try {
      const results = await searchLocations(city);
      if (!Array.isArray(results) || results.length === 0) {
        setError(
          "Không tìm thấy địa điểm. Hãy thử nhập tên kèm xã/phường, huyện/quận và tỉnh/thành phố.",
        );
        return;
      }

      setLocationResults(results);
    } catch (searchError) {
      setError(searchError.message);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleFavorite = (city) => {
    setFavorites(toggleFavoriteCity(city, favorites));
  };

  const isFavorite = (city) => isFavoriteCity(favorites, city);
  const hasOpenStreetMapResults = locationResults.some(
    (location) => location.source === "OpenStreetMap",
  );
  const hasGeoNamesResults = locationResults.some(
    (location) => location.source === "GeoNames",
  );

  return (
    <div className="page-content weather-page">
      <section className="city-explorer-hero">
        <div className="city-explorer-copy">
          <p className="weather-page-eyebrow">
            <Sparkles size={15} /> Khám phá thế giới
          </p>
          <h1>Explore Cities</h1>
          <p>
            Tìm thời tiết ở thôn, tổ dân phố, xã/phường hoặc thành phố. Nếu tên
            trùng, nhập kèm huyện/quận và tỉnh/thành phố. Tránh nhập thông tin
            cá nhân hoặc số nhà.
          </p>
          <form className="city-search-form" onSubmit={searchCity}>
            <label className="city-search-field">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setError("");
                  setLocationResults([]);
                }}
                placeholder="Ví dụ: thôn ..., xã ..., huyện ..., tỉnh ..."
                aria-label="Tìm địa điểm"
              />
            </label>
            <button type="submit" disabled={isSearching}>
              {isSearching ? "Đang tìm..." : "Tìm thời tiết"}
            </button>
          </form>
          <div className="city-quick-searches" aria-label="Tìm nhanh">
            <span>Gợi ý:</span>
            {["Hanoi", "Tokyo", "Paris", "London"].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setQuery(city);
                  setError("");
                  showWeather(city);
                }}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
        <div className="city-explorer-art" aria-hidden="true">
          <div className="explorer-orbit explorer-orbit-one" />
          <div className="explorer-orbit explorer-orbit-two" />
          <div className="explorer-globe">🌍</div>
          <span className="explorer-star explorer-star-one">✦</span>
          <span className="explorer-star explorer-star-two">✧</span>
        </div>
      </section>

      {error && (
        <p className="weather-error-banner" role="alert">
          {error}
        </p>
      )}
      {locationResults.length > 0 && (
        <section className="location-search-results" aria-live="polite">
          <div className="weather-section-heading">
            <div>
              <p className="weather-page-eyebrow">Kết quả tìm kiếm</p>
              <h2>Chọn đúng địa điểm</h2>
            </div>
          </div>
          <div className="location-search-result-list">
            {locationResults.map((location) => (
              <article
                className="location-search-result"
                key={`${location.latitude}-${location.longitude}`}
              >
                <MapPin size={19} aria-hidden="true" />
                <div>
                  <h3>{location.name}</h3>
                  <p>{location.displayName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => showWeatherAtLocation(location)}
                >
                  Xem thời tiết
                  <ArrowUpRight size={16} />
                </button>
              </article>
            ))}
          </div>
          <p className="location-search-attribution">
            Địa danh:{" "}
            {hasOpenStreetMapResults && (
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                © OpenStreetMap contributors
              </a>
            )}
            {hasOpenStreetMapResults && hasGeoNamesResults && " · "}
            {hasGeoNamesResults && (
              <a
                href="https://www.geonames.org/"
                target="_blank"
                rel="noreferrer"
              >
                GeoNames
              </a>
            )}
          </p>
        </section>
      )}
      <section className="city-directory-section">
        <div className="weather-section-heading">
          <div>
            <p className="weather-page-eyebrow">Chọn một điểm đến</p>
            <h2>Thành phố nổi bật</h2>
          </div>
          <span className="city-result-count">
            {visibleCities.length} thành phố
          </span>
        </div>

        {visibleCities.length > 0 ? (
          <div className="city-directory-grid">
            {visibleCities.map((city) => (
              <article
                className="city-directory-card"
                key={city.name}
              >
                <div className={`city-card-art city-card-art-${city.art}`}>
                  <span>{city.region}</span>
                  <button
                    className={`icon-action-button ${isFavorite(city.name) ? "is-favorite" : ""}`}
                    type="button"
                    onClick={() => toggleFavorite(city.name)}
                    aria-label={`${isFavorite(city.name) ? "Bỏ yêu thích" : "Thêm yêu thích"} ${city.name}`}
                    title={
                      isFavorite(city.name)
                        ? "Bỏ khỏi yêu thích"
                        : "Thêm vào yêu thích"
                    }
                  >
                    <Heart
                      size={18}
                      fill={isFavorite(city.name) ? "currentColor" : "none"}
                    />
                  </button>
                  <MapPin className="city-art-pin" size={25} />
                </div>
                <div className="city-directory-card-content">
                  <div>
                    <h3>{city.name}</h3>
                    <p>{city.country}</p>
                  </div>
                  <p className="city-card-description">{city.description}</p>
                  <button
                    className="city-weather-link"
                    type="button"
                    onClick={() => showWeather(city.name)}
                  >
                    Xem thời tiết
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="weather-empty-state city-search-empty">
            <div className="weather-empty-icon">
              <Search size={26} />
            </div>
            <h2>Không có thành phố phù hợp</h2>
            <p>
              Thử tìm trong danh sách hoặc nhập địa chỉ đầy đủ hơn để tra cứu
              thời tiết trực tiếp.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Cities;
