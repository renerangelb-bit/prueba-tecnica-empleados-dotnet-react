# Sistema de Registro de Empleados (CRUD)

Aplicación Fullstack para la gestión de un directorio de personal con operaciones CRUD completas (Crear, Listar, Actualizar y Eliminar), arquitectura en capas en .NET, pruebas unitarias con xUnit, persistencia en SQL Server y cliente web en React + TypeScript.

---

## Stack Tecnológico

- **Backend:** ASP.NET Core Web API — **.NET 10** (`net10.0`)
  - Entity Framework Core (`10.0.*`) con SQL Server Provider y configuración por Fluent API
  - Documentación interactiva con OpenAPI (`10.0.16`) y **Scalar** (`Scalar.AspNetCore`)
  - Manejo global de excepciones con `IExceptionHandler` y respuestas estándar `ProblemDetails` (RFC 7807)
  - Pruebas unitarias con **xUnit** (`EmpleadosApi.Tests`)
- **Base de Datos:** **SQL Server Express** (`.\SQLEXPRESS`)
- **Frontend:** **React + Vite + TypeScript** (modo estricto)
  - Tailwind CSS v4 (`@tailwindcss/vite`), `react-hook-form`, `lucide-react`, `sonner`

---

## Arquitectura del Proyecto

### Backend (`backend/`)
Solución `PruebaEtronic.sln` compuesta por dos proyectos:

1. **`EmpleadosApi/`** (Web API en capas)
   - `Models/` — Entidad `Empleado` (`DateOnly` para `FechaIngreso`, evitando desfases de zona horaria).
   - `Data/` — `AppDbContext` configurado con Fluent API respetando exactamente tipos y longitudes de la tabla `Empleados`.
   - `DTOs/` — `EmpleadoCreateDto`, `EmpleadoUpdateDto` y `EmpleadoResponseDto` con validaciones por Data Annotations.
   - `Repositories/` — `IEmpleadoRepository` y `EmpleadoRepository` (consultas asíncronas con `AsNoTracking()` en lecturas).
   - `Services/` — `IEmpleadoService` y `EmpleadoService` (normalización con `Trim()`, mapeo y lógica de negocio).
   - `Controllers/` — `EmpleadosController` delgado con códigos HTTP explícitos (`200`, `201`, `204`, `400`, `404`).
   - `Exceptions/` — `GlobalExceptionHandler` para capturar excepciones no controladas sin exponer detalles internos.
   - `EmpleadosApi.http` — Colección de peticiones lista para probar cada endpoint desde VS Code o Visual Studio.

2. **`EmpleadosApi.Tests/`** (Pruebas unitarias)
   - `Fakes/FakeEmpleadoRepository.cs` — Repositorio en memoria para aislar las pruebas de SQL Server.
   - `Services/EmpleadoServiceTests.cs` — 8 pruebas unitarias que validan listado, consulta por Id, alta con limpieza de espacios, actualización, eliminación y manejo de registros inexistentes.

### Frontend (`frontend/`)
- `src/types/empleado.ts` — Contratos TypeScript alineados con los DTOs y `ProblemDetails`.
- `src/services/empleadosApi.ts` — Cliente HTTP tipado basado en `fetch` con manejo centralizado de errores (`ApiError`) y soporte de `AbortSignal`.
- `src/utils/empleadosUtils.ts` — Formato de fechas locales, cálculo de antigüedad, iniciales y exportación a CSV con BOM UTF-8 (compatible con acentos en Excel).
- `src/components/` — `EmpleadoTable` (búsqueda, filtro por puesto, ordenamiento por columnas, copia rápida de teléfono y skeletons de carga), `EmpleadoModal` (panel lateral para alta/edición con validación y contadores de caracteres) y `ConfirmDeleteModal`.
- **Extras de interfaz:** Barra de métricas en tiempo real (total de personal, puestos distintos, antigüedad promedio y último ingreso), indicador de estado de conexión con la API y modo claro/oscuro persistente.

---

## Configuración de la Base de Datos

El archivo `basedatos.zip` incluye tanto el script idempotente (`script_empleados.sql`) como el respaldo nativo (`PruebaEtronicDB.bak`). Puedes inicializar la base de datos con cualquiera de las dos opciones:

### Opción A: Ejecutar el script SQL (recomendada)
Abre `script_empleados.sql` en SQL Server Management Studio (SSMS) y ejecútalo, o desde terminal:

```powershell
sqlcmd -S .\SQLEXPRESS -E -C -f 65001 -i "script_empleados.sql"