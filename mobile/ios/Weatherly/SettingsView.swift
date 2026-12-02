import SwiftUI
import WidgetKit

struct SettingsView: View {
    @State private var apiBaseURL = UserDefaults(
        suiteName: WeatherClient.appGroup,
    )?.string(forKey: WeatherClient.apiURLKey) ?? ""
    @State private var city = UserDefaults(
        suiteName: WeatherClient.appGroup,
    )?.string(forKey: WeatherClient.cityKey) ?? "Hanoi"
    @State private var message = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Widget màn hình chính") {
                    TextField("https://api.example.com/api", text: $apiBaseURL)
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                        .autocorrectionDisabled()

                    TextField("Thành phố, ví dụ Hanoi", text: $city)
                        .textInputAutocapitalization(.words)
                } header: {
                    Text("Cấu hình")
                } footer: {
                    Text("Backend phải dùng HTTPS và truy cập được từ iPhone. Không nhập localhost.")
                }

                Section {
                    Button("Lưu và cập nhật widget", action: saveSettings)
                        .fontWeight(.semibold)
                }

                if !message.isEmpty {
                    Section {
                        Text(message)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("Weatherly")
        }
    }

    private func saveSettings() {
        let normalizedURL = apiBaseURL
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let normalizedCity = city.trimmingCharacters(in: .whitespacesAndNewlines)

        guard normalizedURL.lowercased().hasPrefix("https://"),
              !normalizedCity.isEmpty,
              let defaults = UserDefaults(suiteName: WeatherClient.appGroup)
        else {
            message = "Nhập URL HTTPS và tên thành phố hợp lệ."
            return
        }

        defaults.set(normalizedURL, forKey: WeatherClient.apiURLKey)
        defaults.set(normalizedCity, forKey: WeatherClient.cityKey)
        WidgetCenter.shared.reloadAllTimelines()
        message = "Đã lưu. Widget sẽ cập nhật trong giây lát."
    }
}
