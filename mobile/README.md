# Widget thời tiết Weatherly trên điện thoại

Ứng dụng React/Vite không thể tự cài widget trực tiếp lên màn hình chính của
điện thoại. Thư mục này chứa các ứng dụng native đơn giản cho Android và iOS
để cấu hình và hiển thị widget thời tiết. Widget hiển thị thành phố đã chọn,
nhiệt độ, nhiệt độ cảm nhận, độ ẩm và chỉ số chất lượng không khí (AQI); nếu
AQI ở mức 4–5, widget sẽ cảnh báo ô nhiễm.

## Cấu hình Backend

Trước khi thêm hoặc làm mới widget, hãy đặt URL API trong ứng dụng native.
URL phải dùng HTTPS, truy cập được từ điện thoại và kết thúc bằng `/api`.
Ví dụ:

```text
https://weather-api.example.com/api
```

Không dùng `localhost`: trên điện thoại, địa chỉ này trỏ đến chính điện thoại,
không phải máy chủ backend. Tệp `.env` của giao diện web không cấu hình cho
các ứng dụng native. Có thể thay đổi URL trong ứng dụng Android hoặc iOS.
Ứng dụng gọi các endpoint backend `/weather/current` và
`/weather/air-quality`; khóa API OpenWeather không được lưu trong ứng dụng.

## Android

Mở thư mục `android/` bằng Android Studio. Cần cài JDK 17 và Android SDK 35.
Build và chạy cấu hình `app`, sau đó mở **Weatherly Widget** để nhập URL API
và tên thành phố. Tiếp theo, mở trình chọn widget của màn hình chính và thêm
widget **Weatherly**. Android sẽ lên lịch làm mới dữ liệu khoảng 30 phút một
lần.

## iOS

Mở `ios/Weatherly.xcodeproj` bằng Xcode 15 trở lên, chọn scheme ứng dụng
Weatherly rồi chạy trên trình mô phỏng hoặc thiết bị iOS 17 trở lên. Để ký và
cài ứng dụng lên thiết bị, hãy thay bundle identifier mẫu và đăng ký App Group
`group.com.weatherly.widget` (hoặc thay đồng nhất giá trị này trong cả hai tệp
entitlements và `WeatherClient.swift`). Mở Weatherly để cấu hình URL HTTPS và
thành phố, sau đó thêm widget từ thư viện widget của iOS. iOS tự quyết định
thời điểm làm mới widget; chu kỳ làm mới chỉ mang tính ước lượng, không được
đảm bảo cố định.

## Giới hạn nền tảng

Hai widget sử dụng thành phố đã cấu hình trong ứng dụng tương ứng và cần kết
nối mạng để truy cập backend. Dự án hiện chưa có công cụ build native trong
môi trường Windows; việc build và ký ứng dụng iOS cần thực hiện trên máy Mac
có Xcode. Bản đồ radar RainViewer và cảnh báo dựa trên dự báo của ứng dụng web
chỉ có trên giao diện web, không hiển thị trong các widget gọn nhẹ này.
