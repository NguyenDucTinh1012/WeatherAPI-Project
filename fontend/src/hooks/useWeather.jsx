
import { useCallback, useRef, useState } from "react";
import {
  getAirQualityByCoordinates,
  getCurrentWeatherByCoordinates,
  getForecastOverviewByCoordinates,
  searchLocations,
} from "../Services/weatherService";

export default function useWeather() {
  const requestId = useRef(0);
  const [currentWeather, setCurrentWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [airQualityLoading, setAirQualityLoading] = useState(false);
  const [airQualityError, setAirQualityError] = useState("");
  const [forecast, setForecast] = useState([]);
  const [hourlyForecast, setHourlyForecast] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAirQuality = useCallback(async (lat, lon, activeRequestId) => {
    setAirQuality(null);
    setAirQualityLoading(true);
    setAirQualityError("");

    try {
      const data = await getAirQualityByCoordinates(lat, lon);
      if (activeRequestId === requestId.current) {
        setAirQuality(data);
      }
    } catch (err) {
      if (activeRequestId === requestId.current) {
        setAirQualityError(err.message);
      }
    } finally {
      if (activeRequestId === requestId.current) {
        setAirQualityLoading(false);
      }
    }
  }, []);

  const loadResolvedLocation = useCallback(async (
    location,
    searchText,
    activeRequestId,
  ) => {
    void loadAirQuality(
      location.latitude,
      location.longitude,
      activeRequestId,
    );

    const [current, forecastData] = await Promise.all([
      getCurrentWeatherByCoordinates(
        location.latitude,
        location.longitude,
      ),
      getForecastOverviewByCoordinates(
        location.latitude,
        location.longitude,
      ),
    ]);

    if (activeRequestId !== requestId.current) {
      return;
    }

    setCurrentWeather({
      ...current,
      city: location.name,
      country: location.country || current.country,
      address: location.displayName || current.address,
      latitude: location.latitude,
      longitude: location.longitude,
      locationSource: location.source,
      searchText,
    });
    setForecast(Array.isArray(forecastData?.daily) ? forecastData.daily : []);
    setHourlyForecast(
      Array.isArray(forecastData?.hourly) ? forecastData.hourly : [],
    );
  }, [loadAirQuality]);

  const searchCity = useCallback(async (city) => {
    if (!city.trim()) {
      setError("Vui lòng nhập tên thành phố.");
      return;
    }

    const activeRequestId = ++requestId.current;
    setCurrentWeather(null);
    setAirQuality(null);
    setAirQualityLoading(false);
    setAirQualityError("");
    setForecast([]);
    setHourlyForecast([]);
    setLoading(true);
    setError("");

    try {
      const locations = await searchLocations(city);
      if (!Array.isArray(locations) || locations.length === 0) {
        throw new Error(
          "Không tìm thấy địa điểm. Hãy thử nhập tên kèm xã/phường, huyện/quận và tỉnh/thành phố.",
        );
      }

      if (activeRequestId !== requestId.current) {
        return;
      }

      await loadResolvedLocation(locations[0], city, activeRequestId);
    } catch (err) {
      if (activeRequestId === requestId.current) {
        setError(err.message);
      }
    } finally {
      if (activeRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [loadResolvedLocation]);

  const searchByLocation = useCallback(async (lat, lon, place) => {
    const activeRequestId = ++requestId.current;
    setCurrentWeather(null);
    setAirQuality(null);
    setAirQualityLoading(false);
    setAirQualityError("");
    setForecast([]);
    setHourlyForecast([]);
    setLoading(true);
    setError("");

    try {
      void loadAirQuality(lat, lon, activeRequestId);

      const current = await getCurrentWeatherByCoordinates(lat, lon);
      if (activeRequestId !== requestId.current) {
        return;
      }

      setCurrentWeather(place
        ? {
            ...current,
            city: place.name,
            country: place.country || current.country,
            address: place.address || current.address,
            latitude: lat,
            longitude: lon,
            locationSource: place.source || "",
            searchText: place.searchText,
          }
        : current);

      const forecastData = await getForecastOverviewByCoordinates(lat, lon);
      if (activeRequestId !== requestId.current) {
        return;
      }

      setForecast(Array.isArray(forecastData?.daily) ? forecastData.daily : []);
      setHourlyForecast(
        Array.isArray(forecastData?.hourly) ? forecastData.hourly : [],
      );
    } catch (err) {
      if (activeRequestId === requestId.current) {
        setError(err.message);
      }
    } finally {
      if (activeRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [loadAirQuality]);

  return {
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
  };
}
