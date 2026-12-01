
const API_URL = import.meta.env.VITE_API_BASE_URL;

// Hàm dùng chung để gửi request đến Backend
const fetchWeatherAPI = async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Backend trả về dữ liệu không hợp lệ");
    }

    if (!response.ok) {
        throw new Error(
            result?.message || `Lỗi HTTP: ${response.status}`
        );
    }

    if (result.success === false) {
        throw new Error(
            result.message || "Không thể lấy dữ liệu thời tiết"
        );
    }

    return result.data;
};

// 1. Thời tiết hiện tại theo thành phố
export const getCurrentWeather = async (city) => {
    const endpoint = `/weather/current?city=${encodeURIComponent(city)}`;

    return await fetchWeatherAPI(endpoint);
};

// 2. Thời tiết hiện tại theo tọa độ GPS
export const getCurrentWeatherByCoordinates = async (lat, lon) => {
    const endpoint = `/weather/current?lat=${lat}&lon=${lon}`;

    return await fetchWeatherAPI(endpoint);
};

// 3. Dự báo thời tiết 5 ngày
export const getForecast = async (city) => {
    const endpoint = `/weather/forecast?city=${encodeURIComponent(city)}`;

    return await fetchWeatherAPI(endpoint);
};
