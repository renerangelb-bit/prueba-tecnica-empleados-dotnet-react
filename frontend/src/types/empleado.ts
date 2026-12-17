export interface Empleado {
  id: number;
  nombre: string;
  telefono: string;
  puesto: string;
  fechaIngreso: string; // Formato YYYY-MM-DD (DateOnly de .NET)
}

export interface EmpleadoPayload {
  nombre: string;
  telefono: string;
  puesto: string;
  fechaIngreso: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}