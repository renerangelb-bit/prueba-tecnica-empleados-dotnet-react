using EmpleadosApi.DTOs;
using EmpleadosApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmpleadosApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmpleadosController(IEmpleadoService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<EmpleadoResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<EmpleadoResponseDto>>> GetAll(CancellationToken cancellationToken)
    {
        var empleados = await service.GetAllAsync(cancellationToken);
        return Ok(empleados);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(EmpleadoResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EmpleadoResponseDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var empleado = await service.GetByIdAsync(id, cancellationToken);
        if (empleado is null)
        {
            return Problem(
                title: "Empleado no encontrado",
                detail: $"No se encontró un empleado con el Id {id}.",
                statusCode: StatusCodes.Status404NotFound
            );
        }

        return Ok(empleado);
    }

    [HttpPost]
    [ProducesResponseType(typeof(EmpleadoResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<EmpleadoResponseDto>> Create(
        [FromBody] EmpleadoCreateDto dto,
        CancellationToken cancellationToken)
    {
        var creado = await service.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = creado.Id }, creado);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(EmpleadoResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EmpleadoResponseDto>> Update(
        int id,
        [FromBody] EmpleadoUpdateDto dto,
        CancellationToken cancellationToken)
    {
        var actualizado = await service.UpdateAsync(id, dto, cancellationToken);
        if (actualizado is null)
        {
            return Problem(
                title: "Empleado no encontrado",
                detail: $"No se encontró un empleado con el Id {id} para actualizar.",
                statusCode: StatusCodes.Status404NotFound
            );
        }

        return Ok(actualizado);
    }

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var eliminado = await service.DeleteAsync(id, cancellationToken);
        if (!eliminado)
        {
            return Problem(
                title: "Empleado no encontrado",
                detail: $"No se encontró un empleado con el Id {id} para eliminar.",
                statusCode: StatusCodes.Status404NotFound
            );
        }

        return NoContent();
    }
}