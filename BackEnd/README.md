# Hướng dẫn chạy Backend và tìm địa điểm

Backend dùng ASP.NET Core .NET 9. Tìm địa điểm sử dụng OpenStreetMap
(Nominatim), không cần Google Maps API key, billing hoặc cấu hình User Secrets.
Nếu Nominatim không có kết quả, backend có thể dùng GeoNames làm nguồn dự phòng
khi đã cấu hình username GeoNames; cấu hình này không bắt buộc.

## 1. Chạy Backend

Mở solution/project `BackEnd\BackEnd\BackEnd.csproj` bằng Visual Studio 2022,
chọn profile `https` và nhấn **F5**. Hoặc mở PowerShell tại thư mục gốc
repository rồi chạy:

```powershell
dotnet run --project .\BackEnd\BackEnd\BackEnd.csproj --launch-profile https
```

Profile `https` mở:

- `https://localhost:7123`
- `http://localhost:5038`

Trong môi trường Development, tài liệu OpenAPI có tại:

```text
https://localhost:7123/openapi/v1.json
```

## 2. Tìm địa điểm

Frontend gọi endpoint:

```text
GET /api/weather/locations/search?query=<tên địa điểm>
```

Ví dụ kiểm tra từ PowerShell:

```powershell
curl.exe "https://localhost:7123/api/weather/locations/search?query=thôn%20Cát%20Cát%2C%20Sa%20Pa%2C%20Lào%20Cai"
```

API trả về tối đa 5 kết quả, gồm tên, địa chỉ hiển thị, quốc gia, vĩ độ, kinh
độ và nguồn dữ liệu. Ở trang **Explore Cities**, nhập từ khóa rồi nhấn **Tìm
thời tiết**, sau đó chọn kết quả phù hợp. Thời tiết hiện tại và dự báo được
tải theo tọa độ đã chọn để tránh nhầm các địa danh trùng tên.

Trong `BackEnd\BackEnd\WeatherApi.http` có request mẫu để thử endpoint. Profile
HTTPS dùng chứng chỉ phát triển .NET; nếu công cụ dòng lệnh báo lỗi chứng chỉ,
có thể thử URL HTTP local `http://localhost:5038`.

## 3. Nguồn dữ liệu và giới hạn

- **OpenStreetMap Nominatim** là nguồn tìm kiếm chính và hoạt động không cần
  API key.
- Backend giới hạn Nominatim tối đa một request mỗi giây và cache kết quả tìm
  kiếm trong bộ nhớ 7 ngày. Ô tìm kiếm chỉ gửi request khi người dùng nhấn nút,
  không gọi Nominatim autocomplete theo từng ký tự.
- Nếu đã cấu hình `GeoNames:Username`, GeoNames được gọi khi Nominatim không có
  kết quả. Nếu không cấu hình, tìm kiếm vẫn hoạt động bình thường qua
  OpenStreetMap.
- Dữ liệu tùy thuộc độ phủ bản đồ/địa danh. Không thể đảm bảo mọi thôn, tổ dân
  phố hoặc địa chỉ nhỏ đều có dữ liệu. Hãy thử nhập thêm xã/phường, huyện/quận
  và tỉnh/thành phố. Tránh nhập thông tin cá nhân hoặc số nhà.

Khi hiển thị địa danh từ OpenStreetMap, ứng dụng ghi công
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## 4. Dữ liệu thời tiết

- Thời tiết hiện tại dùng OpenWeather và cần cấu hình `OpenWeather:ApiKey`.
- Dự báo 7 ngày và theo giờ dùng Open-Meteo.
- Google Places không còn được sử dụng cho tìm kiếm địa điểm.

## 5. Lỗi thường gặp

### Không tìm thấy địa điểm

Thử thêm các cấp hành chính vào truy vấn, ví dụ:
`thôn Cát Cát, xã Hoàng Liên, thị xã Sa Pa, Lào Cai`. Nominatim chỉ tìm được
địa danh đã có dữ liệu trên OpenStreetMap; một số địa điểm có trên Google Maps
nhưng chưa có trên OpenStreetMap có thể không xuất hiện.

### HTTP 502 hoặc timeout khi tìm kiếm

Backend không kết nối được tới dịch vụ tìm kiếm hoặc dịch vụ phản hồi quá thời
gian chờ. Kiểm tra Internet, firewall/proxy và thử lại sau. Request bị trình
duyệt chủ động hủy khi người dùng rời trang không được xem là lỗi timeout.

### Lỗi thời tiết hiện tại

Kiểm tra `OpenWeather:ApiKey`; key OpenWeather chỉ dùng cho dữ liệu thời tiết,
không liên quan đến tìm kiếm địa điểm. Dự báo Open-Meteo không yêu cầu key.

## 6. Build

Từ thư mục gốc repository:

```powershell
dotnet build .\BackEnd\BackEnd\BackEnd.csproj
```
