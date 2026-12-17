using EmpleadosApi.Data;
using EmpleadosApi.Models;
using Microsoft.EntityFrameworkCore;

namespace EmpleadosApi.Repositories;

public class EmpleadoRepository(AppDbContext context) : IEmpleadoRepository
{
    public async Task<IReadOnlyList<Empleado>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await context.Empleados
            .AsNoTracking()
            .OrderBy(e => e.Id)
            .ToListAsync(cancellationToken);
    }

    public async Task<Empleado?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return await context.Empleados
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == id, cancellationToken);
    }

    public async Task<Empleado> CreateAsync(Empleado empleado, CancellationToken cancellationToken = default)
    {
        context.Empleados.Add(empleado);
        await context.SaveChangesAsync(cancellationToken);
        return empleado;
    }

    public async Task<Empleado?> UpdateAsync(Empleado empleado, CancellationToken cancellationToken = default)
    {
        var existente = await context.Empleados.FindAsync([empleado.Id], cancellationToken);
        if (existente is null)
        {
            return null;
        }

        existente.Nombre = empleado.Nombre;
        existente.Telefono = empleado.Telefono;
        existente.Puesto = empleado.Puesto;
        existente.FechaIngreso = empleado.FechaIngreso;

        await context.SaveChangesAsync(cancellationToken);
        return existente;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var existente = await context.Empleados.FindAsync([id], cancellationToken);
        if (existente is null)
        {
            return false;
        }

        context.Empleados.Remove(existente);
        await context.SaveChangesAsync(cancellationToken);
        return true;
    }
}