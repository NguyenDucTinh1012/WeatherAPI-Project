# WeatherAPI - Frontend

Frontend React/Vite của ứng dụng thời tiết. Giao diện gồm Dashboard, Explore
Cities, Favorite Cities, dự báo 7 ngày, thời tiết theo giờ, biểu đồ nhiệt độ và
lượng mưa, trang thời tiết chi tiết, cài đặt giao diện và đơn vị nhiệt độ.

## Yêu cầu

- Node.js và npm.
- Backend ASP.NET Core chạy tại `https://localhost:7123` (profile HTTPS) hoặc
  địa chỉ backend do bạn cấu hình.

## Cài đặt và chạy

Mở PowerShell trong thư mục `fontend`:

```powershell
npm install
```

Tạo file `.env.local` trong thư mục `fontend` để đặt địa chỉ backend:

```dotenv
VITE_API_BASE_URL=https://localhost:7123/api
```

Sau đó chạy giao diện:

```powershell
npm run dev
```

Vite chạy tại `http://localhost:5173`. Nếu backend dùng địa chỉ khác, cập nhật
`VITE_API_BASE_URL` cho khớp rồi khởi động lại Vite. Không đặt API key hoặc
thông tin bí mật trong frontend.

Để chạy backend từ thư mục gốc repository:

```powershell
dotnet run --project .\BackEnd\BackEnd\BackEnd.csproj --launch-profile https
```

Hướng dẫn cấu hình và xử lý lỗi backend nằm trong
[README của Backend](../BackEnd/README.md).

## Tìm địa điểm

Trang **Explore Cities** gửi truy vấn khi nhấn nút tìm kiếm, sau đó cho phép
chọn một trong các kết quả. Tìm kiếm chính dùng OpenStreetMap Nominatim nên
không cần Google Maps API key hoặc billing. GeoNames chỉ là nguồn dự phòng nếu
backend được cấu hình username; xem thêm hướng dẫn trong README Backend.

Dữ liệu địa danh phụ thuộc độ phủ bản đồ. Nếu chưa tìm thấy thôn/tổ dân phố,
hãy thử thêm xã/phường, huyện/quận và tỉnh/thành phố. Khi hiển thị địa danh từ
OpenStreetMap, ứng dụng ghi công © OpenStreetMap contributors.

## Lệnh thường dùng

```powershell
npm run dev
npm run build
npm run preview
npm run lint
```
