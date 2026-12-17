namespace EmpleadosApi.Models;

public class Empleado
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Telefono { get; set; } = string.Empty;
    public string Puesto { get; set; } = string.Empty;
    public DateOnly FechaIngreso { get; set; }
}