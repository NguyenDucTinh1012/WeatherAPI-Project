
export const convertTemperature = (temperature, unit = "C") => {
  if (temperature === null || temperature === undefined) {
    return null;
  }

  return unit === "F" ? (temperature * 9) / 5 + 32 : temperature;
};

export const formatTemperature = (temperature, unit = "C") => {
  if (temperature === null || temperature === undefined) {
    return "--";
  }

  return `${Math.round(convertTemperature(temperature, unit))}°${unit}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  });
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatWeatherTime = (date) => {
  const localTime = typeof date === "string"
    ? date.match(/T(\d{2}):(\d{2})/)
    : null;

  return localTime
    ? `${localTime[1]}:${localTime[2]}`
    : formatTime(date);
};

export const getWeatherIcon = (icon) => {
  return icon
    ? `https://openweathermap.org/img/wn/${icon}@2x.png`
    : "";
};
