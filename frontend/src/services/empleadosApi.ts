import type { Empleado, EmpleadoPayload, ProblemDetails } from '../types/empleado';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5137/api').replace(/\/+$/, '');
const EMPLEADOS_URL = `${API_BASE_URL}/empleados`;

export class ApiError extends Error {
  readonly status: number;
  readonly validationErrors?: Record<string, string[]>;

  constructor(message: string, status: number, validationErrors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  try {
    const data = (await response.json()) as ProblemDetails;
    const message =
      data.detail ||
      data.title ||
      `Error en la solicitud (HTTP ${response.status}).`;
    return new ApiError(message, response.status, data.errors);
  } catch {
    return new ApiError(
      `Error inesperado del servidor (HTTP ${response.status}).`,
      response.status
    );
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...options?.headers,
      },
      ...options,
    });
  } catch (error: unknown) {
    if (
      options?.signal?.aborted ||
      ((error instanceof DOMException || error instanceof Error) && error.name === 'AbortError')
    ) {
      throw error;
    }
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que la API de .NET esté ejecutándose.',
      0
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const empleadosApi = {
  getAll: (signal?: AbortSignal): Promise<Empleado[]> =>
    request<Empleado[]>(EMPLEADOS_URL, { method: 'GET', signal }),

  getById: (id: number): Promise<Empleado> =>
    request<Empleado>(`${EMPLEADOS_URL}/${id}`, { method: 'GET' }),

  create: (payload: EmpleadoPayload): Promise<Empleado> =>
    request<Empleado>(EMPLEADOS_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: number, payload: EmpleadoPayload): Promise<Empleado> =>
    request<Empleado>(`${EMPLEADOS_URL}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  remove: (id: number): Promise<void> =>
    request<void>(`${EMPLEADOS_URL}/${id}`, { method: 'DELETE' }),
};