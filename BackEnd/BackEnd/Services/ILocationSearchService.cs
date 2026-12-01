using BackEnd.DTOs;

namespace BackEnd.Services;

public interface ILocationSearchService
{
    Task<IReadOnlyList<LocationSearchResultDTO>> SearchAsync(
        string query,
        CancellationToken cancellationToken);
}
