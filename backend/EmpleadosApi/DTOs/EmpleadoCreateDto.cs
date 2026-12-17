using System.ComponentModel.DataAnnotations;

namespace EmpleadosApi.DTOs;

public class EmpleadoCreateDto
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(120, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 120 caracteres.")]
    public string Nombre { get; set; } = string.Empty;

    [Required(ErrorMessage = "El teléfono es obligatorio.")]
    [StringLength(20, MinimumLength = 7, ErrorMessage = "El teléfono debe tener entre 7 y 20 caracteres.")]
    [RegularExpression(@"^[0-9+\-\s()]+$", ErrorMessage = "El teléfono solo puede contener números, espacios y los símbolos +, -, (, ).")]
    public string Telefono { get; set; } = string.Empty;

    [Required(ErrorMessage = "El puesto es obligatorio.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "El puesto debe tener entre 2 y 80 caracteres.")]
    public string Puesto { get; set; } = string.Empty;

    [Required(ErrorMessage = "La fecha de ingreso es obligatoria.")]
    public DateOnly? FechaIngreso { get; set; }
}