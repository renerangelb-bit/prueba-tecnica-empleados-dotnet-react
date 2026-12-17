using EmpleadosApi.Models;

namespace EmpleadosApi.Repositories;

public interface IEmpleadoRepository
{
    Task<IReadOnlyList<Empleado>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<Empleado?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Empleado> CreateAsync(Empleado empleado, CancellationToken cancellationToken = default);
    Task<Empleado?> UpdateAsync(Empleado empleado, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}