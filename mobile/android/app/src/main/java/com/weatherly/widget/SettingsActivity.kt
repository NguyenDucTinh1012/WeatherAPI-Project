package com.weatherly.widget

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast

class SettingsActivity : Activity() {
    private var widgetId = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var apiUrlField: EditText
    private lateinit var cityField: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        widgetId = intent?.getIntExtra(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID,
        ) ?: AppWidgetManager.INVALID_APPWIDGET_ID

        if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            setResult(RESULT_CANCELED)
        }

        val preferences = getSharedPreferences(
            WeatherWidgetProvider.PREFERENCES,
            MODE_PRIVATE,
        )
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(32, 36, 32, 24)
        }
        content.addView(TextView(this).apply {
            text = "Cấu hình Weatherly"
            textSize = 22f
            setTextColor(0xFF0F172A.toInt())
        })
        content.addView(TextView(this).apply {
            text = "Backend URL phải dùng HTTPS và truy cập được từ điện thoại. Không dùng localhost."
            textSize = 14f
            setPadding(0, 12, 0, 12)
        })

        apiUrlField = EditText(this).apply {
            hint = "https://api.example.com/api"
            setSingleLine(true)
            setText(preferences.getString(WeatherWidgetProvider.API_URL, ""))
        }
        cityField = EditText(this).apply {
            hint = "Thành phố, ví dụ Hanoi"
            setSingleLine(true)
            setText(preferences.getString(WeatherWidgetProvider.CITY, "Hanoi"))
        }
        content.addView(apiUrlField, matchParent())
        content.addView(cityField, matchParent())
        content.addView(Button(this).apply {
            text = "Lưu cấu hình"
            setOnClickListener { saveSettings() }
        }, matchParent())

        setContentView(content)
    }

    private fun saveSettings() {
        val apiUrl = apiUrlField.text.toString().trim().trimEnd('/')
        val city = cityField.text.toString().trim()
        if (!apiUrl.startsWith("https://", ignoreCase = true)
            || city.isBlank()
        ) {
            Toast.makeText(
                this,
                "Nhập URL HTTPS và tên thành phố hợp lệ.",
                Toast.LENGTH_LONG,
            ).show()
            return
        }

        getSharedPreferences(WeatherWidgetProvider.PREFERENCES, MODE_PRIVATE)
            .edit()
            .putString(WeatherWidgetProvider.API_URL, apiUrl)
            .putString(WeatherWidgetProvider.CITY, city)
            .apply()

        if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
            WeatherWidgetProvider.refreshWidget(this, widgetId)
            setResult(
                RESULT_OK,
                Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId),
            )
        } else {
            WeatherWidgetProvider.refreshAll(this)
        }

        finish()
    }

    private fun matchParent() = LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.WRAP_CONTENT,
    )
}
