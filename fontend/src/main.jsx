
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";
import TemperatureUnitProvider from "./context/TemperatureUnitProvider";

import "./Styles/variables.css";
import "./Styles/global.css";
import "./Styles/responsive.css";
import "./Styles/weather.css";
import "./Styles/city-pages.css";
import "./Styles/radar.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <TemperatureUnitProvider>
          <App />
        </TemperatureUnitProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
