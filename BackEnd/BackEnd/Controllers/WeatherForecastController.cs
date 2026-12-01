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

        // GET: api/weather/current?city=Hanoi
        // GET: api/weather/current?lat=21.0285&lon=105.8542
        [HttpGet("current")]
        public async Task<IActionResult> GetCurrentWeather(
            [FromQuery] string? city,
            [FromQuery] double? lat,
            [FromQuery] double? lon)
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
                        await _weatherService.GetCurrentWeatherByCityAsync(city.Trim());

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
                        lat.Value, lon.Value);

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
            [FromQuery] string? city)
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
                    await _weatherService.GetForecastAsync(city.Trim());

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
    }
}
