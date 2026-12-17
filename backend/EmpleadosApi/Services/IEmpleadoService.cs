using EmpleadosApi.DTOs;

namespace EmpleadosApi.Services;

public interface IEmpleadoService
{
    Task<IReadOnlyList<EmpleadoResponseDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<EmpleadoResponseDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<EmpleadoResponseDto> CreateAsync(EmpleadoCreateDto dto, CancellationToken cancellationToken = default);
    Task<EmpleadoResponseDto?> UpdateAsync(int id, EmpleadoUpdateDto dto, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}