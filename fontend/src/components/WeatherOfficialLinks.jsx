function WeatherOfficialLinks() {
  return (
    <aside className="weather-official-links" aria-label="Nguồn thời tiết và cảnh báo">
      <h3>Nguồn cảnh báo và theo dõi thời tiết</h3>
      <div className="weather-official-links-list">
        <a href="https://www.nchmf.gov.vn/kttv/vi-VN/1/thoi-tiet-nguy-hiem-5-15.html">
          Cảnh báo thời tiết nguy hiểm — Trung tâm Dự báo KTTV Quốc gia
        </a>
        <a href="https://www.nchmf.gov.vn/kttv/vi-VN/1/bao-ap-thap-nhiet-doi-2049-15.html">
          Bão và áp thấp nhiệt đới — Trung tâm Dự báo KTTV Quốc gia
        </a>
        <a href="https://www.nchmf.gov.vn/kttv/vi-VN/1/thuy-van-nguy-hiem-15-18.html">
          Cảnh báo thủy văn, lũ và ngập lụt
        </a>
        <a href="https://www.windy.com/-Hurricanes/hurricanes">
          Theo dõi bão nhiệt đới trên Windy
        </a>
        <a href="https://play.google.com/store/apps/details?id=com.viettel.citizens.hanoi">
          iHanoi trên Google Play
        </a>
        <a href="https://apps.apple.com/vn/app/ihanoi/id6470901306">
          iHanoi trên App Store
        </a>
      </div>
      <p>
        Ứng dụng chưa nhúng cảnh báo chính thức hoặc bản đồ ngập iHanoi vì chưa
        có API công khai được xác nhận. Mở nguồn gốc để xem thông tin mới nhất.
      </p>
    </aside>
  );
}

export default WeatherOfficialLinks;
