import { useContext } from "react";
import TemperatureUnitContext from "../context/TemperatureUnitContext";

export default function useTemperatureUnit() {
  const context = useContext(TemperatureUnitContext);

  if (!context) {
    throw new Error(
      "useTemperatureUnit must be used inside TemperatureUnitProvider",
    );
  }

  return context;
}
