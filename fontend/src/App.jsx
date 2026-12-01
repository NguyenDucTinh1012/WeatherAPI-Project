
import { useState } from "react";

import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import ForecastList from "./components/ForecastList";

import {
    getCurrentWeather,
    getCurrentWeatherByCoordinates,
    getForecast
} from "./Services/weatherService";

import "./styles/global.css";
import "./styles/weather.css";

function App() {
    // Tên thành phố tìm kiếm
    const [city, setCity] = useState("Hanoi");

    // Dữ liệu thời tiết hiện tại
    const [weather, setWeather] = useState(null);

    // Dữ liệu dự báo
    const [forecasts, setForecasts] = useState([]);

    // Trạng thái tải dữ liệu
    const [loading, setLoading] = useState(false);

    // Thông báo lỗi
    const [error, setError] = useState("");

    // Hàm lấy dữ liệu thời tiết theo thành phố
    const handleSearch = async (searchCity) => {
        if (!searchCity.trim()) {
            setError("Vui lòng nhập tên thành phố");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const [currentData, forecastData] = await Promise.all([
                getCurrentWeather(searchCity),
                getForecast(searchCity)
            ]);

            setWeather(currentData);
            setForecasts(forecastData || []);
            setCity(searchCity);

        } catch (err) {
            setError(err.message);
            setWeather(null);
            setForecasts([]);

        } finally {
            setLoading(false);
        }
    };

    // Hàm lấy thời tiết theo vị trí GPS
    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setError("Trình duyệt không hỗ trợ định vị GPS");
            return;
        }

        setLoading(true);
        setError("");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;

                    const currentData =
                        await getCurrentWeatherByCoordinates(lat, lon);

                    const forecastData =
                        await getForecast(currentData.city);

                    setWeather(currentData);
                    setForecasts(forecastData || []);
                    setCity(currentData.city);

                } catch (err) {
                    setError(err.message);
                } finally {
                    setLoading(false);
                }
            },

            (err) => {
                setLoading(false);

                if (err.code === 1) {
                    setError("Bạn chưa cấp quyền truy cập vị trí");
                } else if (err.code === 2) {
                    setError("Không xác định được vị trí hiện tại");
                } else {
                    setError("Yêu cầu lấy vị trí đã hết thời gian");
                }
            },

            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    return (
        <div className="app-container">

            {/* Header */}
            <Header onGetLocation={handleGetLocation} />

            {/* Search */}
            <SearchBar
                city={city}
                setCity={setCity}
                onSearch={handleSearch}
                loading={loading}
            />

            {/* Loading */}
            {loading && (
                <p className="status-message">
                    Đang tải dữ liệu thời tiết...
                </p>
            )}

            {/* Error */}
            {error && (
                <p className="status-message">
                    {error}
                </p>
            )}

            {/* Weather information */}
            {!loading && weather && (
                <>
                    <CurrentWeather weather={weather} />

                    <WeatherDetails weather={weather} />

                    <ForecastList forecasts={forecasts} />
                </>
            )}

            {/* Initial message */}
            {!loading && !weather && !error && (
                <p className="status-message">
                    Nhập tên thành phố để xem thông tin thời tiết.
                </p>
            )}

        </div>
    );
}

export default App;
