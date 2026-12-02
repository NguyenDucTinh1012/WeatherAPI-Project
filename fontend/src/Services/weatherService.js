
import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// Xử lý dữ liệu trả về từ Backend
const handleResponse = (response) => {
  const result = response.data;

  if (!result.success) {
    throw new Error(result.message || "Không thể lấy dữ liệu thời tiết");
  }

  return result.data;
};

// Xử lý lỗi API
const handleError = (error) => {
  if (error.response) {
    throw new Error(
      error.response.data?.message ||
      "Máy chủ xảy ra lỗi."
    );
  }

  if (error.code === "ECONNABORTED") {
    throw new Error("Yêu cầu quá thời gian chờ.");
  }

  if (error.request) {
    throw new Error(
      "Không thể kết nối đến máy chủ. Hãy kiểm tra Backend API."
    );
  }

  throw new Error(error.message || "Đã xảy ra lỗi.");
};

// Lấy thời tiết theo tên thành phố
export const getCurrentWeather = async (city) => {
  try {
    const response = await api.get("/weather/current", {
      params: { city },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Lấy thời tiết theo tọa độ GPS
export const getCurrentWeatherByCoordinates = async (lat, lon) => {
  try {
    const response = await api.get("/weather/current", {
      params: { lat, lon },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

export const getAirQualityByCoordinates = async (lat, lon) => {
  try {
    const response = await api.get("/weather/air-quality", {
      params: { lat, lon },
    });

    return handleResponse(response);
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(
        "Backend chưa có endpoint chất lượng không khí. Hãy khởi động lại Backend rồi thử lại.",
        { cause: error },
      );
    }

    return handleError(error);
  }
};

export const searchLocations = async (query) => {
  try {
    const response = await api.get("/weather/locations/search", {
      params: { query },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Lấy dự báo thời tiết
export const getForecast = async (city) => {
  try {
    const response = await api.get("/weather/forecast", {
      params: { city },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

// Lấy dữ liệu dự báo theo các mốc 3 giờ và tổng hợp theo 7 ngày
export const getForecastOverview = async (city) => {
  try {
    const response = await api.get("/weather/forecast-overview", {
      params: { city },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

export const getForecastOverviewByCoordinates = async (lat, lon) => {
  try {
    const response = await api.get("/weather/forecast-overview", {
      params: { lat, lon },
    });

    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};
