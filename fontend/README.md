# WeatherAPI - Frontend

Frontend React/Vite của ứng dụng thời tiết. Giao diện gồm Dashboard, Explore
Cities, Favorite Cities, dự báo 7 ngày, thời tiết theo giờ, biểu đồ nhiệt độ và
lượng mưa, bản đồ radar và các lớp gió/mưa/sóng/mây/dông, chất lượng không khí,
cảnh báo dựa trên dự báo, gợi ý hoạt động ngoài trời, nguồn cảnh báo chính
thức, trang theo dõi bão, trang thời tiết chi tiết, cài đặt giao diện và đơn
vị nhiệt độ.

Radar dùng ảnh mưa RainViewer trong khoảng 2 giờ gần nhất. Các lớp gió/mưa/sóng/
mây/dông dùng bản đồ nhúng Windy và dự báo ECMWF; lớp dông/sét là dự báo, không
phải quan trắc sét trực tiếp. Cảnh báo mưa lớn/dông/nguy cơ ngập là ước tính từ
dự báo, không thay thế thông báo chính thức. Liên kết đến trang cảnh báo chính
thức của Trung tâm Dự báo KTTV Quốc gia, bộ theo dõi bão Windy và ứng dụng
iHanoi được hiển thị trong phần cảnh báo. Ứng dụng chưa nhúng dữ liệu cảnh báo
hoặc bản đồ ngập thời gian thực do chưa có API/nguồn cấp dữ liệu được xác nhận.
Gợi ý giặt giũ/chạy bộ/lái xe/rửa xe dựa trên dự báo, không thay thế đánh giá
tại chỗ hoặc khuyến cáo y tế.
Widget màn hình chính Android/iOS là các app native riêng; xem hướng dẫn tại
[mobile/README](../mobile/README.md).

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
chọn một trong các kết quả. Tìm kiếm chính dùng Open-Meteo Geocoding API nên
không cần API key. GeoNames chỉ là nguồn dự phòng nếu backend được cấu hình
username; xem thêm hướng dẫn trong README Backend.

Dữ liệu địa danh phụ thuộc độ phủ của nhà cung cấp. Nếu chưa tìm thấy thôn/tổ
dân phố, hãy thử thêm xã/phường, huyện/quận và tỉnh/thành phố.

## Lệnh thường dùng

```powershell
npm run dev
npm run build
npm run preview
npm run lint
```
