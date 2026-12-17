# Registro de Empleados (CRUD)

> **Repositorio:** https://github.com/renerangelb-bit/prueba-tecnica-empleados-dotnet-react  
> **Nota de entrega:** Intenté subir la prueba a CodeGlobal (modalidad Peticiones Libres), pero la plataforma me marcó “Límite alcanzado” incluso sin `bin`, `obj` ni `node_modules` (el total era 34.4 KB). Por eso dejo aquí el proyecto completo: backend, pruebas unitarias, frontend y respaldos de la base de datos.

CRUD de empleados con ASP.NET Core Web API, SQL Server y React.

## Stack y versiones

- **Backend:** .NET 10 (`net10.0`, SDK `10.0.300`), ASP.NET Core Web API, Entity Framework Core 10, xUnit y Scalar para la documentación OpenAPI.
- **Base de datos:** SQL Server Express (`.\SQLEXPRESS`).
- **Frontend:** Node.js `v24.12.0`, React `19.x`, TypeScript en modo estricto, Vite, Tailwind CSS v4, `react-hook-form`, `lucide-react` y `sonner`.

## Estructura del proyecto

### Backend (`backend/PruebaEtronic.slnx`)

- `EmpleadosApi/`: la API está organizada por carpetas: `Models`, `Data`, `DTOs`, `Repositories`, `Services`, `Controllers` y `Exceptions`.
  - `Empleado` usa `DateOnly` para `FechaIngreso` y así evitar desfases de fecha por zona horaria.
  - Los errores no controlados pasan por `GlobalExceptionHandler`, que devuelve `ProblemDetails` (RFC 7807) sin exponer detalles internos.
  - También dejé `EmpleadosApi.http` con peticiones listas para probar cada endpoint desde VS Code o Visual Studio.

- `EmpleadosApi.Tests/`: tiene 8 pruebas unitarias con xUnit sobre `EmpleadoService`. Usan `FakeEmpleadoRepository` en memoria, así que no necesitas SQL Server para correrlas.

### Frontend (`frontend/`)

- `src/components/`: tabla con búsqueda, filtro por puesto, ordenamiento, copia rápida de teléfono, modal de alta/edición con validaciones y confirmación antes de eliminar.
- `src/utils/empleadosUtils.ts`: cálculo de antigüedad, formato de fechas locales y exportación a CSV con BOM UTF-8 para que Excel muestre bien los acentos.

### Base de datos (`database/`)

- `script_empleados.sql`: script idempotente que crea `PruebaEtronicDB`, la tabla `Empleados` y 4 registros de prueba.
- `PruebaEtronicDB.bak`: respaldo nativo de SQL Server Express.

## Configuración de la base de datos

Para crear la base tienes dos opciones:

### Opción A: Ejecutar el script SQL (la más rápida)

Abre `database/script_empleados.sql` en SSMS y ejecútalo, o corre esto en PowerShell desde la raíz del proyecto:

```powershell
sqlcmd -S .\SQLEXPRESS -E -C -f 65001 -i "database\script_empleados.sql"
```

### Opción B: Restaurar el respaldo `.bak`

En SSMS, haz clic derecho en **Databases > Restore Database > Device** y selecciona `database/PruebaEtronicDB.bak`.

### Cadena de conexión de ejemplo

Va en `backend/EmpleadosApi/appsettings.json`. Si tu instancia no es `.\SQLEXPRESS`, cambia `Server`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.\\SQLEXPRESS;Database=PruebaEtronicDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

## Cómo ejecutar el proyecto

### 1. Correr las pruebas unitarias

Desde la raíz del proyecto:

```powershell
dotnet test backend/PruebaEtronic.slnx
```

Resultado esperado: 8 pruebas aprobadas y 0 fallidas.

### 2. Levantar el backend

```powershell
cd backend/EmpleadosApi
dotnet restore
dotnet run
```

La API queda en `http://localhost:5137` y en desarrollo la documentación de Scalar está en `http://localhost:5137/scalar/v1`.

### 3. Levantar el frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

*(Si cambiaste el puerto del backend, copia `frontend/.env.example` a `frontend/.env` y actualiza la URL de la API).*

Abre `http://localhost:5173` en tu navegador.

## Endpoints principales

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| `GET` | `/api/empleados` | Lista todos los empleados | `200 OK` |
| `GET` | `/api/empleados/{id}` | Obtiene un empleado por Id | `200 OK`, `404 Not Found` |
| `POST` | `/api/empleados` | Crea un nuevo empleado | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/empleados/{id}` | Actualiza un empleado existente | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/api/empleados/{id}` | Elimina un empleado por Id | `204 No Content`, `404 Not Found` |