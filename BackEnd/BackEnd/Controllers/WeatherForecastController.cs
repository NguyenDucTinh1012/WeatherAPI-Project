using BackEnd.DTOs;
using BackEnd.Services;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace BackEnd.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WeatherController : ControllerBase
    {
        private readonly IWeatherService _weatherService;

        public WeatherController(IWeatherService weatherService)
        {
            _weatherService = weatherService;
        }

        /// <summary>Gets the air quality index and pollutant concentrations by coordinates.</summary>
        [HttpGet("air-quality")]
        [ProducesResponseType(typeof(WeatherResponseDTO<AirQualityDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status502BadGateway)]
        [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
        [ProducesResponseType(StatusCodes.Status504GatewayTimeout)]
        public async Task<IActionResult> GetAirQuality(
            [FromQuery] double? lat,
            [FromQuery] double? lon,
            CancellationToken cancellationToken)
        {
            if (!lat.HasValue || !lon.HasValue
                || !double.IsFinite(lat.Value) || lat < -90 || lat > 90
                || !double.IsFinite(lon.Value) || lon < -180 || lon > 180)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Vui lòng cung cấp tọa độ latitude và longitude hợp lệ."
                });
            }

            try
            {
                var result = await _weatherService.GetAirQualityByCoordinatesAsync(
                    lat.Value,
                    lon.Value,
                    cancellationToken);

                return StatusCode(result.StatusCode, result);
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(StatusCodes.Status503ServiceUnavailable, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(StatusCodes.Status504GatewayTimeout, new
                {
                    success = false,
                    message = "Dịch vụ chất lượng không khí phản hồi quá thời gian chờ. Hãy thử lại."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Không thể lấy dữ liệu chất lượng không khí."
                });
            }
            catch (JsonException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Dữ liệu chất lượng không khí trả về không hợp lệ."
                });
            }
        }

        /// <summary>Gets pollen concentrations forecast for the next 24 hours.</summary>
        [HttpGet("pollen")]
        [ProducesResponseType(typeof(WeatherResponseDTO<PollenForecastDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status502BadGateway)]
        [ProducesResponseType(StatusCodes.Status504GatewayTimeout)]
        public async Task<IActionResult> GetPollenForecast(
            [FromQuery] double? lat,
            [FromQuery] double? lon,
            CancellationToken cancellationToken)
        {
            if (!HasValidCoordinates(lat, lon))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Vui lòng cung cấp tọa độ latitude và longitude hợp lệ."
                });
            }

            try
            {
                var result = await _weatherService.GetPollenForecastByCoordinatesAsync(
                    lat!.Value,
                    lon!.Value,
                    cancellationToken);

                return StatusCode(result.StatusCode, result);
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(StatusCodes.Status504GatewayTimeout, new
                {
                    success = false,
                    message = "Dự báo phấn hoa phản hồi quá thời gian chờ."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Không thể lấy dữ liệu dự báo phấn hoa."
                });
            }
            catch (JsonException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Dữ liệu dự báo phấn hoa trả về không hợp lệ."
                });
            }
        }

        /// <summary>Gets wave, sea temperature, and model-derived tide forecasts.</summary>
        [HttpGet("marine")]
        [ProducesResponseType(typeof(WeatherResponseDTO<MarineForecastDTO>), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status502BadGateway)]
        [ProducesResponseType(StatusCodes.Status504GatewayTimeout)]
        public async Task<IActionResult> GetMarineForecast(
            [FromQuery] double? lat,
            [FromQuery] double? lon,
            CancellationToken cancellationToken)
        {
            if (!HasValidCoordinates(lat, lon))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Vui lòng cung cấp tọa độ latitude và longitude hợp lệ."
                });
            }

            try
            {
                var result = await _weatherService.GetMarineForecastByCoordinatesAsync(
                    lat!.Value,
                    lon!.Value,
                    cancellationToken);

                return StatusCode(result.StatusCode, result);
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(StatusCodes.Status504GatewayTimeout, new
                {
                    success = false,
                    message = "Dự báo hàng hải phản hồi quá thời gian chờ."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Không thể lấy dữ liệu dự báo hàng hải."
                });
            }
            catch (JsonException)
            {
                return StatusCode(StatusCodes.Status502BadGateway, new
                {
                    success = false,
                    message = "Dữ liệu dự báo hàng hải trả về không hợp lệ."
                });
            }
        }

        // GET: api/weather/current?city=Hanoi
        // GET: api/weather/current?lat=21.0285&lon=105.8542
        [HttpGet("current")]
        public async Task<IActionResult> GetCurrentWeather(
            [FromQuery] string? city,
            [FromQuery] double? lat,
            [FromQuery] double? lon,
            CancellationToken cancellationToken)
        {
            try
            {
                // Chỉ cho phép chọn một trong hai cách tìm kiếm
                if (!string.IsNullOrWhiteSpace(city))
                {
                    if (lat.HasValue || lon.HasValue)
                    {
                        return BadRequest(new
                        {
                            success = false,
                            message = "Chỉ được chọn tìm kiếm theo thành phố hoặc tọa độ."
                        });
                    }

                    var result =
                        await _weatherService.GetCurrentWeatherByCityAsync(
                            city.Trim(),
                            cancellationToken);

                    return StatusCode(result.StatusCode, result);
                }

                // Phải cung cấp đủ cả latitude và longitude
                if (!lat.HasValue || !lon.HasValue)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Vui lòng nhập tên thành phố hoặc cả latitude và longitude."
                    });
                }

                // Kiểm tra phạm vi tọa độ
                if (lat < -90 || lat > 90 || lon < -180 || lon > 180)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Tọa độ không hợp lệ."
                    });
                }

                var coordinateResult =
                    await _weatherService.GetCurrentWeatherByCoordinatesAsync(
                        lat.Value, lon.Value, cancellationToken);

                return StatusCode(coordinateResult.StatusCode, coordinateResult);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(503, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(504, new
                {
                    success = false,
                    message = "Dịch vụ thời tiết phản hồi quá thời gian chờ. Hãy kiểm tra kết nối mạng và thử lại."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Không thể lấy dữ liệu từ dịch vụ thời tiết."
                });
            }
            catch (JsonException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Dữ liệu thời tiết trả về không hợp lệ."
                });
            }
        }

        // GET: api/weather/forecast?city=Hanoi
        [HttpGet("forecast")]
        public async Task<IActionResult> GetForecast(
            [FromQuery] string? city,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(city))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Vui lòng nhập tên thành phố."
                });
            }

            try
            {
                var result =
                    await _weatherService.GetForecastAsync(
                        city.Trim(),
                        cancellationToken);

                return StatusCode(result.StatusCode, result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(503, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(504, new
                {
                    success = false,
                    message = "Dịch vụ thời tiết phản hồi quá thời gian chờ. Hãy kiểm tra kết nối mạng và thử lại."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Không thể lấy dự báo thời tiết."
                });
            }
            catch (JsonException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Dữ liệu dự báo trả về không hợp lệ."
                });
            }
        }

        // GET: api/weather/forecast-overview?city=Hanoi
        [HttpGet("forecast-overview")]
        public async Task<IActionResult> GetForecastOverview(
            [FromQuery] string? city,
            [FromQuery] double? lat,
            [FromQuery] double? lon,
            CancellationToken cancellationToken)
        {
            var hasCity = !string.IsNullOrWhiteSpace(city);
            var hasCoordinates = lat.HasValue || lon.HasValue;
            if (hasCity && hasCoordinates)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Chỉ được chọn tìm kiếm theo thành phố hoặc tọa độ."
                });
            }

            if ((!hasCity && (!lat.HasValue || !lon.HasValue))
                || (hasCity && hasCoordinates))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Vui lòng nhập địa điểm hoặc cả latitude và longitude."
                });
            }

            if (hasCoordinates
                && (lat < -90 || lat > 90 || lon < -180 || lon > 180))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Tọa độ không hợp lệ."
                });
            }

            try
            {
                var result = hasCoordinates
                    ? await _weatherService.GetForecastOverviewByCoordinatesAsync(
                        lat!.Value,
                        lon!.Value,
                        cancellationToken)
                    : await _weatherService.GetForecastOverviewAsync(
                        city!.Trim(),
                        cancellationToken);

                return StatusCode(result.StatusCode, result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (InvalidOperationException ex)
            {
                return StatusCode(503, new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                return StatusCode(504, new
                {
                    success = false,
                    message = "Dịch vụ thời tiết phản hồi quá thời gian chờ. Hãy kiểm tra kết nối mạng và thử lại."
                });
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Không thể lấy dự báo thời tiết."
                });
            }
            catch (JsonException)
            {
                return StatusCode(502, new
                {
                    success = false,
                    message = "Dữ liệu dự báo trả về không hợp lệ."
                });
            }
        }

        private static bool HasValidCoordinates(double? lat, double? lon)
        {
            return lat.HasValue
                && lon.HasValue
                && double.IsFinite(lat.Value)
                && lat.Value >= -90
                && lat.Value <= 90
                && double.IsFinite(lon.Value)
                && lon.Value >= -180
                && lon.Value <= 180;
        }
    }
}
