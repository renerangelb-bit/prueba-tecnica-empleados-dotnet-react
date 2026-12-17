namespace EmpleadosApi.DTOs;

public record EmpleadoResponseDto(
    int Id,
    string Nombre,
    string Telefono,
    string Puesto,
    DateOnly FechaIngreso
);