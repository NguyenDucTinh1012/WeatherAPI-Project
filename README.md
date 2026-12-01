# WeatherAPI Project

Ứng dụng thời tiết gồm frontend React/Vite và backend ASP.NET Core Web API.
Giao diện hỗ trợ xem thời tiết hiện tại, tìm địa điểm, lưu thành phố yêu thích,
xem dự báo 7 ngày/theo giờ và biểu đồ nhiệt độ, lượng mưa.

## Chức năng chính

- **Dashboard:** thời tiết hiện tại, chi tiết các chỉ số và tìm theo vị trí.
- **Explore Cities:** tìm địa điểm, xem các kết quả phù hợp rồi chọn địa điểm
  để mở trang thời tiết chi tiết.
- **Favorite Cities:** lưu và theo dõi các địa điểm yêu thích.
- **Weather Forecast:** dự báo 7 ngày, dự báo theo giờ, xác suất/lượng mưa và
  biểu đồ.
- **Weather Details:** xem chi tiết thời tiết của địa điểm đã chọn.
- **Settings:** đổi giao diện sáng/tối và đơn vị nhiệt độ.

## Cấu trúc repository

```text
BackEnd/       ASP.NET Core Web API (.NET 9)
fontend/       React + Vite
```

## Nguồn dữ liệu

- Thời tiết hiện tại: **OpenWeather**; cần có cấu hình
  `OpenWeather:ApiKey` ở backend.
- Dự báo 7 ngày và theo giờ: **Open-Meteo**.
- Tìm địa điểm: **OpenStreetMap Nominatim**, không cần Google Maps API key,
  billing hoặc User Secrets. Backend giới hạn Nominatim một request mỗi giây
  và cache kết quả trong 7 ngày.
- **GeoNames** là nguồn tìm kiếm dự phòng tùy chọn nếu backend được cấu hình
  `GeoNames:Username`.

Độ phủ tìm kiếm phụ thuộc dữ liệu bản đồ. Nếu chưa tìm thấy thôn/tổ dân phố,
hãy thử thêm xã/phường, huyện/quận và tỉnh/thành phố. Dữ liệu địa danh từ
OpenStreetMap được ghi công theo
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

## Chạy ứng dụng trên Windows

### 1. Chạy backend

Cài .NET 9 SDK. Nếu máy chưa cấu hình key OpenWeather, mở PowerShell tại thư
mục gốc repository và chạy lệnh sau với key của bạn:

```powershell
dotnet user-secrets set "OpenWeather:ApiKey" "OPENWEATHER_API_KEY_CUA_BAN" --project .\BackEnd\BackEnd\BackEnd.csproj
```

Key OpenWeather chỉ dùng cho thời tiết hiện tại; không cần Google API key để
tìm địa điểm. Sau đó khởi động backend:

```powershell
dotnet run --project .\BackEnd\BackEnd\BackEnd.csproj --launch-profile https
```

Backend chạy tại `https://localhost:7123` và `http://localhost:5038`. Có thể
thay lệnh trên bằng cách mở `BackEnd\BackEnd\BackEnd.csproj` trong Visual Studio
2022, chọn profile `https` và nhấn **F5**.

### 2. Chạy frontend

Mở một cửa sổ PowerShell khác tại thư mục gốc repository. Tạo file
`fontend\.env.local` với nội dung:

```dotenv
VITE_API_BASE_URL=https://localhost:7123/api
```

Sau đó chạy:

```powershell
Set-Location .\fontend
npm install
npm run dev
```

Mở `http://localhost:5173` trên trình duyệt. Nếu backend chạy ở địa chỉ khác,
cập nhật `VITE_API_BASE_URL` rồi khởi động lại Vite. Không đưa API key vào
frontend hoặc commit key vào repository.

## Build và kiểm tra

Chạy từ thư mục gốc:

```powershell
dotnet build .\BackEnd\BackEnd\BackEnd.csproj
Set-Location .\fontend
npm run build
npm run lint
```

## Tài liệu chi tiết

- [Hướng dẫn Backend](./BackEnd/README.md)
- [Hướng dẫn Frontend](./fontend/README.md)
