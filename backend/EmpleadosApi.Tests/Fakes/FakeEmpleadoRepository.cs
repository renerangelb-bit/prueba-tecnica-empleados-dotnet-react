using EmpleadosApi.Models;
using EmpleadosApi.Repositories;

namespace EmpleadosApi.Tests.Fakes;

public class FakeEmpleadoRepository : IEmpleadoRepository
{
    private readonly List<Empleado> _empleados = [];
    private int _nextId = 1;

    public FakeEmpleadoRepository(IEnumerable<Empleado>? semilla = null)
    {
        if (semilla is null) return;

        foreach (var item in semilla)
        {
            var id = item.Id > 0 ? item.Id : _nextId;
            _nextId = Math.Max(_nextId, id + 1);
            _empleados.Add(new Empleado
            {
                Id = id,
                Nombre = item.Nombre,
                Telefono = item.Telefono,
                Puesto = item.Puesto,
                FechaIngreso = item.FechaIngreso
            });
        }
    }

    public Task<IReadOnlyList<Empleado>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        IReadOnlyList<Empleado> resultado = _empleados
            .OrderBy(e => e.Id)
            .Select(Clonar)
            .ToList();

        return Task.FromResult(resultado);
    }

    public Task<Empleado?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var encontrado = _empleados.FirstOrDefault(e => e.Id == id);
        return Task.FromResult(encontrado is null ? null : Clonar(encontrado));
    }

    public Task<Empleado> CreateAsync(Empleado empleado, CancellationToken cancellationToken = default)
    {
        var creado = new Empleado
        {
            Id = _nextId++,
            Nombre = empleado.Nombre,
            Telefono = empleado.Telefono,
            Puesto = empleado.Puesto,
            FechaIngreso = empleado.FechaIngreso
        };

        _empleados.Add(creado);
        return Task.FromResult(Clonar(creado));
    }

    public Task<Empleado?> UpdateAsync(Empleado empleado, CancellationToken cancellationToken = default)
    {
        var existente = _empleados.FirstOrDefault(e => e.Id == empleado.Id);
        if (existente is null)
        {
            return Task.FromResult<Empleado?>(null);
        }

        existente.Nombre = empleado.Nombre;
        existente.Telefono = empleado.Telefono;
        existente.Puesto = empleado.Puesto;
        existente.FechaIngreso = empleado.FechaIngreso;

        return Task.FromResult<Empleado?>(Clonar(existente));
    }

    public Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var existente = _empleados.FirstOrDefault(e => e.Id == id);
        if (existente is null)
        {
            return Task.FromResult(false);
        }

        _empleados.Remove(existente);
        return Task.FromResult(true);
    }

    private static Empleado Clonar(Empleado e) => new()
    {
        Id = e.Id,
        Nombre = e.Nombre,
        Telefono = e.Telefono,
        Puesto = e.Puesto,
        FechaIngreso = e.FechaIngreso
    };
}