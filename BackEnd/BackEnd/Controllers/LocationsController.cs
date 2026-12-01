using BackEnd.DTOs;
using BackEnd.Services;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace BackEnd.Controllers;

/// <summary>Searches for weather locations.</summary>
[Route("api/weather/locations")]
[ApiController]
public sealed class LocationsController : ControllerBase
{
    private readonly ILocationSearchService _locationSearchService;

    public LocationsController(ILocationSearchService locationSearchService)
    {
        _locationSearchService = locationSearchService;
    }

    /// <summary>Searches Open-Meteo Geocoding and, when configured, GeoNames.</summary>
    [HttpGet("search")]
    [ProducesResponseType(typeof(WeatherResponseDTO<IReadOnlyList<LocationSearchResultDTO>>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status502BadGateway)]
    [ProducesResponseType(StatusCodes.Status504GatewayTimeout)]
    public async Task<ActionResult<WeatherResponseDTO<IReadOnlyList<LocationSearchResultDTO>>>> Search(
        [FromQuery] string? query,
        CancellationToken cancellationToken)
    {
        var normalizedQuery = query?.Trim();
        if (string.IsNullOrWhiteSpace(normalizedQuery)
            || normalizedQuery.Length < 2
            || normalizedQuery.Length > 200)
        {
            return BadRequest(new
            {
                success = false,
                message = "Nhập từ 2 đến 200 ký tự để tìm địa điểm."
            });
        }

        try
        {
            var locations = await _locationSearchService.SearchAsync(
                normalizedQuery,
                cancellationToken);

            return Ok(new WeatherResponseDTO<IReadOnlyList<LocationSearchResultDTO>>
            {
                Success = true,
                Message = locations.Count == 0
                    ? "Không tìm thấy địa điểm phù hợp."
                    : "Đã tìm thấy địa điểm.",
                Data = locations,
                StatusCode = StatusCodes.Status200OK
            });
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return StatusCode(StatusCodes.Status504GatewayTimeout, new
            {
                success = false,
                message = "Dịch vụ tìm địa điểm phản hồi quá thời gian chờ. Hãy thử lại."
            });
        }
        catch (HttpRequestException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, new
            {
                success = false,
                message = "Không thể kết nối tới dịch vụ tìm địa điểm. Hãy kiểm tra kết nối mạng rồi thử lại."
            });
        }
        catch (JsonException)
        {
            return StatusCode(StatusCodes.Status502BadGateway, new
            {
                success = false,
                message = "Dữ liệu địa điểm nhận được không hợp lệ."
            });
        }
    }
}
