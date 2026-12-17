using EmpleadosApi.DTOs;
using EmpleadosApi.Models;
using EmpleadosApi.Services;
using EmpleadosApi.Tests.Fakes;
using Xunit;

namespace EmpleadosApi.Tests.Services;

public class EmpleadoServiceTests
{
    private static List<Empleado> CrearSemilla() =>
    [
        new Empleado
        {
            Id = 1,
            Nombre = "Ana Sofía Martínez López",
            Telefono = "4491234567",
            Puesto = "Desarrolladora Backend",
            FechaIngreso = new DateOnly(2024, 3, 15)
        },
        new Empleado
        {
            Id = 2,
            Nombre = "Carlos Eduardo Ramírez Torres",
            Telefono = "4492345678",
            Puesto = "Analista de QA",
            FechaIngreso = new DateOnly(2023, 11, 1)
        }
    ];

    [Fact]
    public async Task GetAllAsync_DebeRetornarTodosLosEmpleadosMapeados()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var resultado = await service.GetAllAsync();

        Assert.Equal(2, resultado.Count);
        Assert.Equal("Ana Sofía Martínez López", resultado[0].Nombre);
        Assert.Equal("Carlos Eduardo Ramírez Torres", resultado[1].Nombre);
    }

    [Fact]
    public async Task GetByIdAsync_CuandoExiste_DebeRetornarEmpleado()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var resultado = await service.GetByIdAsync(1);

        Assert.NotNull(resultado);
        Assert.Equal(1, resultado.Id);
        Assert.Equal("Desarrolladora Backend", resultado.Puesto);
    }

    [Fact]
    public async Task GetByIdAsync_CuandoNoExiste_DebeRetornarNull()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var resultado = await service.GetByIdAsync(999);

        Assert.Null(resultado);
    }

    [Fact]
    public async Task CreateAsync_DebeRecortarEspaciosYPersistirRegistro()
    {
        var repository = new FakeEmpleadoRepository(CrearSemilla());
        var service = new EmpleadoService(repository);

        var dto = new EmpleadoCreateDto
        {
            Nombre = "  Luis Alberto Gómez  ",
            Telefono = "  4495551234 ",
            Puesto = "  Ingeniero DevOps  ",
            FechaIngreso = new DateOnly(2026, 2, 10)
        };

        var creado = await service.CreateAsync(dto);

        Assert.Equal(3, creado.Id);
        Assert.Equal("Luis Alberto Gómez", creado.Nombre);
        Assert.Equal("4495551234", creado.Telefono);
        Assert.Equal("Ingeniero DevOps", creado.Puesto);
        Assert.Equal(new DateOnly(2026, 2, 10), creado.FechaIngreso);
    }

    [Fact]
    public async Task UpdateAsync_CuandoExiste_DebeActualizarYRecortarEspacios()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var dto = new EmpleadoUpdateDto
        {
            Nombre = "  Ana Sofía Martínez  ",
            Telefono = " 4499998888 ",
            Puesto = " Arquitecta .NET ",
            FechaIngreso = new DateOnly(2024, 3, 15)
        };

        var actualizado = await service.UpdateAsync(1, dto);

        Assert.NotNull(actualizado);
        Assert.Equal(1, actualizado.Id);
        Assert.Equal("Ana Sofía Martínez", actualizado.Nombre);
        Assert.Equal("4499998888", actualizado.Telefono);
        Assert.Equal("Arquitecta .NET", actualizado.Puesto);
    }

    [Fact]
    public async Task UpdateAsync_CuandoNoExiste_DebeRetornarNull()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var dto = new EmpleadoUpdateDto
        {
            Nombre = "Registro Inexistente",
            Telefono = "4490000000",
            Puesto = "Tester",
            FechaIngreso = new DateOnly(2025, 1, 1)
        };

        var resultado = await service.UpdateAsync(999, dto);

        Assert.Null(resultado);
    }

    [Fact]
    public async Task DeleteAsync_CuandoExiste_DebeRetornarTrueYEliminarRegistro()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var eliminado = await service.DeleteAsync(2);
        var restantes = await service.GetAllAsync();

        Assert.True(eliminado);
        Assert.Single(restantes);
        Assert.Equal(1, restantes[0].Id);
    }

    [Fact]
    public async Task DeleteAsync_CuandoNoExiste_DebeRetornarFalse()
    {
        var service = new EmpleadoService(new FakeEmpleadoRepository(CrearSemilla()));

        var eliminado = await service.DeleteAsync(999);

        Assert.False(eliminado);
    }
}