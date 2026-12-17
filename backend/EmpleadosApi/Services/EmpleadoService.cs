using EmpleadosApi.DTOs;
using EmpleadosApi.Models;
using EmpleadosApi.Repositories;

namespace EmpleadosApi.Services;

public class EmpleadoService(IEmpleadoRepository repository) : IEmpleadoService
{
    public async Task<IReadOnlyList<EmpleadoResponseDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var empleados = await repository.GetAllAsync(cancellationToken);
        return empleados.Select(MapToResponseDto).ToList();
    }

    public async Task<EmpleadoResponseDto?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var empleado = await repository.GetByIdAsync(id, cancellationToken);
        return empleado is null ? null : MapToResponseDto(empleado);
    }

    public async Task<EmpleadoResponseDto> CreateAsync(EmpleadoCreateDto dto, CancellationToken cancellationToken = default)
    {
        var nuevoEmpleado = new Empleado
        {
            Nombre = dto.Nombre.Trim(),
            Telefono = dto.Telefono.Trim(),
            Puesto = dto.Puesto.Trim(),
            FechaIngreso = dto.FechaIngreso!.Value
        };

        var creado = await repository.CreateAsync(nuevoEmpleado, cancellationToken);
        return MapToResponseDto(creado);
    }

    public async Task<EmpleadoResponseDto?> UpdateAsync(int id, EmpleadoUpdateDto dto, CancellationToken cancellationToken = default)
    {
        var empleadoActualizar = new Empleado
        {
            Id = id,
            Nombre = dto.Nombre.Trim(),
            Telefono = dto.Telefono.Trim(),
            Puesto = dto.Puesto.Trim(),
            FechaIngreso = dto.FechaIngreso!.Value
        };

        var actualizado = await repository.UpdateAsync(empleadoActualizar, cancellationToken);
        return actualizado is null ? null : MapToResponseDto(actualizado);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        return repository.DeleteAsync(id, cancellationToken);
    }

    private static EmpleadoResponseDto MapToResponseDto(Empleado empleado) => new(
        empleado.Id,
        empleado.Nombre,
        empleado.Telefono,
        empleado.Puesto,
        empleado.FechaIngreso
    );
}