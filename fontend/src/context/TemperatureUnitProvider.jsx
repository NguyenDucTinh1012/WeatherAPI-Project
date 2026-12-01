import { useCallback, useEffect, useState } from "react";
import TemperatureUnitContext from "./TemperatureUnitContext";

const STORAGE_KEY = "weather-temperature-unit";

function TemperatureUnitProvider({ children }) {
  const [unit, setUnit] = useState(() =>
    localStorage.getItem(STORAGE_KEY) === "F" ? "F" : "C",
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, unit);
  }, [unit]);

  const toggleUnit = useCallback(() => {
    setUnit((currentUnit) => (currentUnit === "C" ? "F" : "C"));
  }, []);

  return (
    <TemperatureUnitContext.Provider value={{ unit, toggleUnit }}>
      {children}
    </TemperatureUnitContext.Provider>
  );
}

export default TemperatureUnitProvider;
