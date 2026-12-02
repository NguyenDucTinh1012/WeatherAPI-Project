import Foundation

enum WeatherClientError: LocalizedError {
    case missingConfiguration
    case invalidResponse(String)

    var errorDescription: String? {
        switch self {
        case .missingConfiguration:
            return "Mở Weatherly và nhập Backend HTTPS URL cùng thành phố."
        case .invalidResponse(let message):
            return message
        }
    }
}

struct WeatherSnapshot {
    let city: String
    let temperature: Double
    let feelsLike: Double
    let humidity: Int
    let aqi: Int?

    var aqiLabel: String {
        switch aqi ?? 0 {
        case 1: "Tốt"
        case 2: "Khá"
        case 3: "Trung bình"
        case 4: "Kém"
        case 5: "Rất kém"
        default: "Rất kém"
        }
    }

    var pollutionWarning: String? {
        guard let aqi, aqi >= 4 else { return nil }
        return aqi == 5
            ? "Ô nhiễm rất cao: hạn chế ra ngoài."
            : "Ô nhiễm cao: hạn chế hoạt động ngoài trời."
    }
}

private struct WeatherEnvelope<Value: Decodable>: Decodable {
    let success: Bool
    let message: String?
    let data: Value?
}

private struct CurrentWeatherResponse: Decodable {
    let city: String
    let temperature: Double
    let feelsLike: Double
    let humidity: Int
    let latitude: Double
    let longitude: Double
}

private struct AirQualityResponse: Decodable {
    let aqi: Int
}

enum WeatherClient {
    static let appGroup = "group.com.weatherly.widget"
    static let apiURLKey = "apiBaseURL"
    static let cityKey = "city"

    static func fetchSnapshot() async throws -> WeatherSnapshot {
        let defaults = UserDefaults(suiteName: appGroup)
        let baseURL = (defaults?.string(forKey: apiURLKey) ?? "")
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let city = (defaults?.string(forKey: cityKey) ?? "Hanoi")
            .trimmingCharacters(in: .whitespacesAndNewlines)

        guard baseURL.lowercased().hasPrefix("https://"),
              !city.isEmpty,
              var currentComponents = URLComponents(string: "\(baseURL)/weather/current")
        else {
            throw WeatherClientError.missingConfiguration
        }

        currentComponents.queryItems = [URLQueryItem(name: "city", value: city)]
        guard let currentURL = currentComponents.url else {
            throw WeatherClientError.invalidResponse("Backend URL không hợp lệ.")
        }

        let currentEnvelope: WeatherEnvelope<CurrentWeatherResponse> =
            try await fetch(currentURL)
        guard currentEnvelope.success, let current = currentEnvelope.data else {
            throw WeatherClientError.invalidResponse(
                currentEnvelope.message ?? "Không lấy được thời tiết hiện tại.",
            )
        }

        guard var airQualityComponents =
                URLComponents(string: "\(baseURL)/weather/air-quality")
        else {
            throw WeatherClientError.invalidResponse("Backend URL không hợp lệ.")
        }
        airQualityComponents.queryItems = [
            URLQueryItem(name: "lat", value: String(current.latitude)),
            URLQueryItem(name: "lon", value: String(current.longitude)),
        ]
        guard let airQualityURL = airQualityComponents.url else {
            throw WeatherClientError.invalidResponse("Tọa độ địa điểm không hợp lệ.")
        }

        let airQualityEnvelope: WeatherEnvelope<AirQualityResponse>? =
            try? await fetch(airQualityURL)
        let aqi = airQualityEnvelope?.success == true
            ? airQualityEnvelope?.data?.aqi
            : nil

        return WeatherSnapshot(
            city: current.city.isEmpty ? city : current.city,
            temperature: current.temperature,
            feelsLike: current.feelsLike,
            humidity: current.humidity,
            aqi: aqi,
        )
    }

    private static func fetch<Value: Decodable>(_ url: URL) async throws -> Value {
        var request = URLRequest(url: url)
        request.timeoutInterval = 15
        let (data, response) = try await URLSession.shared.data(for: request)

        guard let response = response as? HTTPURLResponse,
              (200..<300).contains(response.statusCode)
        else {
            throw WeatherClientError.invalidResponse("Backend trả về lỗi HTTP.")
        }

        return try JSONDecoder().decode(Value.self, from: data)
    }
}
