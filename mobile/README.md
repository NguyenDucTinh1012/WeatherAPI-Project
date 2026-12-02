# Weatherly mobile widgets

The React/Vite project cannot install operating-system home-screen widgets by
itself. This folder contains minimal native host apps for Android and iOS. Both
widgets show the configured city, temperature, feels-like temperature, humidity,
and AQI; AQI levels 4–5 display a pollution warning.

## Backend configuration

Set the API base URL in each native app before adding/refreshing its widget. Use
an HTTPS address reachable from the phone, ending in `/api`, for example:

```text
https://weather-api.example.com/api
```

Do not use `localhost`: on a phone it refers to the phone itself. The web
frontend's `.env` does not configure native apps. The URL can be changed in the
Android/iOS host app. These clients call the existing `/weather/current` and
`/weather/air-quality` backend endpoints; they do not contain the OpenWeather
API key.

## Android

Open `android/` in Android Studio with JDK 17 and Android SDK 35 installed.
Build and run the `app` configuration, open **Weatherly Widget** to set the API
URL and city, then add the **Weatherly** widget from the launcher's widget
picker. Android schedules a refresh approximately every 30 minutes.

## iOS

Open `ios/Weatherly.xcodeproj` in Xcode 15 or newer, select the Weatherly app
scheme, and run on an iOS 17+ simulator or device. For device signing, change
the sample bundle identifiers and register the App Group
`group.com.weatherly.widget` (or replace it consistently in both entitlements
and `WeatherClient.swift`). Open Weatherly to configure the HTTPS API URL and
city, then add its widget from the iOS widget gallery. WidgetKit refresh timing
is managed by iOS and is approximate, not guaranteed.

## Platform limitations

Both widgets use the city configured in their host app and need network access
to the backend. The existing project does not include native build tools in the
Windows development environment; iOS signing/building must be completed on
macOS with Xcode. RainViewer radar and the web app's forecast-based alerts are
available in the web app, not in these compact widgets.
