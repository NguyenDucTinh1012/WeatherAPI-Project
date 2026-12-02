import SwiftUI
import WidgetKit

struct WeatherWidgetEntry: TimelineEntry {
    let date: Date
    let city: String
    let snapshot: WeatherSnapshot?
    let errorMessage: String?
}

struct WeatherWidgetProvider: TimelineProvider {
    func placeholder(in context: Context) -> WeatherWidgetEntry {
        WeatherWidgetEntry(
            date: .now,
            city: "Hanoi",
            snapshot: WeatherSnapshot(
                city: "Hanoi",
                temperature: 28,
                feelsLike: 31,
                humidity: 72,
                aqi: 2,
            ),
            errorMessage: nil,
        )
    }

    func getSnapshot(
        in context: Context,
        completion: @escaping (WeatherWidgetEntry) -> Void,
    ) {
        Task {
            completion(await makeEntry())
        }
    }

    func getTimeline(
        in context: Context,
        completion: @escaping (Timeline<WeatherWidgetEntry>) -> Void,
    ) {
        Task {
            let entry = await makeEntry()
            completion(
                Timeline(
                    entries: [entry],
                    policy: .after(Date().addingTimeInterval(30 * 60)),
                ),
            )
        }
    }

    private func makeEntry() async -> WeatherWidgetEntry {
        do {
            let snapshot = try await WeatherClient.fetchSnapshot()
            return WeatherWidgetEntry(
                date: .now,
                city: snapshot.city,
                snapshot: snapshot,
                errorMessage: nil,
            )
        } catch {
            let configuredCity = UserDefaults(suiteName: WeatherClient.appGroup)?
                .string(forKey: WeatherClient.cityKey) ?? "Weatherly"
            return WeatherWidgetEntry(
                date: .now,
                city: configuredCity,
                snapshot: nil,
                errorMessage: error.localizedDescription,
            )
        }
    }
}

struct WeatherWidgetView: View {
    let entry: WeatherWidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(entry.city)
                .font(.headline)
                .lineLimit(1)

            if let snapshot = entry.snapshot {
                HStack(alignment: .center) {
                    Text("\(Int(snapshot.temperature.rounded()))°")
                        .font(.system(size: 38, weight: .bold))
                    Spacer(minLength: 4)
                    Text("Ẩm \(snapshot.humidity)%")
                        .font(.caption)
                }

                Text("Cảm giác như \(Int(snapshot.feelsLike.rounded()))°")
                    .font(.caption)
                    .foregroundStyle(.secondary)

                if let aqi = snapshot.aqi {
                    Text("AQI \(aqi) · \(snapshot.aqiLabel)")
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(aqi >= 4 ? .red : .primary)
                } else {
                    Text("AQI không khả dụng")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }

                if let warning = snapshot.pollutionWarning {
                    Text(warning)
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(.red)
                        .lineLimit(2)
                }
            } else {
                Text(entry.errorMessage ?? "Mở Weatherly để cấu hình widget.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(3)
            }
        }
        .padding()
        .containerBackground(.background, for: .widget)
    }
}

struct WeatherlyWeatherWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(
            kind: "WeatherlyWeatherWidget",
            provider: WeatherWidgetProvider(),
        ) { entry in
            WeatherWidgetView(entry: entry)
        }
        .configurationDisplayName("Weatherly")
        .description("Thời tiết, độ ẩm và chất lượng không khí.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

@main
struct WeatherlyWidgetBundle: WidgetBundle {
    var body: some Widget {
        WeatherlyWeatherWidget()
    }
}
