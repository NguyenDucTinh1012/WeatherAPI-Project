package com.weatherly.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.widget.RemoteViews
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.nio.charset.StandardCharsets
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

class WeatherWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        manager: AppWidgetManager,
        appWidgetIds: IntArray,
    ) {
        appWidgetIds.forEach { refreshWidget(context, it) }
    }

    companion object {
        const val PREFERENCES = "weatherly_widget_settings"
        const val API_URL = "api_base_url"
        const val CITY = "city"
        private val executor = Executors.newSingleThreadExecutor()

        fun refreshAll(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                ComponentName(context, WeatherWidgetProvider::class.java),
            )
            ids.forEach { refreshWidget(context, it) }
        }

        fun refreshWidget(context: Context, widgetId: Int) {
            val manager = AppWidgetManager.getInstance(context)
            val views = RemoteViews(context.packageName, R.layout.weather_widget)
            manager.updateAppWidget(widgetId, views)

            executor.execute {
                try {
                    val preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
                    val apiBaseUrl = preferences.getString(API_URL, "").orEmpty().trimEnd('/')
                    val city = preferences.getString(CITY, "Hanoi").orEmpty()
                    if (apiBaseUrl.isBlank()) {
                        views.setTextViewText(R.id.widget_city, "Weatherly")
                        views.setTextViewText(
                            R.id.widget_warning,
                            "Mở ứng dụng để cấu hình Backend URL.",
                        )
                        manager.updateAppWidget(widgetId, views)
                        return@execute
                    }

                    val current = fetchJson(
                        "$apiBaseUrl/weather/current?city=${
                            URLEncoder.encode(city, StandardCharsets.UTF_8.name())
                        }",
                    ).getJSONObject("data")
                    val temperature = current.getDouble("temperature")
                    val feelsLike = current.getDouble("feelsLike")
                    val humidity = current.getInt("humidity")

                    views.setTextViewText(R.id.widget_city, city)
                    views.setTextViewText(
                        R.id.widget_temperature,
                        "${temperature.toInt()}°",
                    )
                    views.setTextViewText(R.id.widget_humidity, "Ẩm $humidity%")
                    views.setTextViewText(
                        R.id.widget_feels_like,
                        "Cảm giác như ${feelsLike.toInt()}° · Cập nhật ${
                            SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date())
                        }",
                    )

                    try {
                        val latitude = current.getDouble("latitude")
                        val longitude = current.getDouble("longitude")
                        val aqi = fetchJson(
                            "$apiBaseUrl/weather/air-quality?lat=$latitude&lon=$longitude",
                        ).getJSONObject("data").getInt("aqi")
                        val aqiLabel = when (aqi) {
                            1 -> "Tốt"
                            2 -> "Khá"
                            3 -> "Trung bình"
                            4 -> "Kém"
                            else -> "Rất kém"
                        }
                        views.setTextViewText(
                            R.id.widget_air_quality,
                            "AQI $aqi · $aqiLabel",
                        )
                        views.setTextViewText(
                            R.id.widget_warning,
                            if (aqi >= 4) {
                                "Ô nhiễm cao: hạn chế hoạt động ngoài trời."
                            } else {
                                ""
                            },
                        )
                    } catch (airQualityError: Exception) {
                        views.setTextViewText(
                            R.id.widget_air_quality,
                            "AQI không khả dụng",
                        )
                        views.setTextViewText(
                            R.id.widget_warning,
                            airQualityError.message ?: "Không lấy được chất lượng không khí.",
                        )
                    }

                    manager.updateAppWidget(widgetId, views)
                } catch (error: Exception) {
                    views.setTextViewText(R.id.widget_warning, error.message ?: "Không lấy được dữ liệu.")
                    manager.updateAppWidget(widgetId, views)
                }
            }
        }

        private fun fetchJson(address: String): JSONObject {
            val connection = URL(address).openConnection() as HttpURLConnection
            connection.connectTimeout = 12_000
            connection.readTimeout = 12_000
            connection.requestMethod = "GET"
            return try {
                val status = connection.responseCode
                if (status !in 200..299) {
                    throw IOException("Backend trả về HTTP $status.")
                }

                val body = connection.inputStream.bufferedReader().use { it.readText() }
                val envelope = JSONObject(body)
                if (!envelope.optBoolean("success")) {
                    throw IOException(
                        envelope.optString("message", "Backend trả về dữ liệu không hợp lệ."),
                    )
                }
                envelope
            } finally {
                connection.disconnect()
            }
        }
    }
}
