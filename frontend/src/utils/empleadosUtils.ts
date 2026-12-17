import type { Empleado } from '../types/empleado';

export function parseLocalDate(isoDate: string): Date | null {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return null;

  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
    return null;
  }

  return new Date(year, month, day);
}

export function formatFecha(isoDate: string): string {
  const date = parseLocalDate(isoDate);
  if (!date) return isoDate;

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function calcularMesesAntiguedad(isoDate: string): number {
  const inicio = parseLocalDate(isoDate);
  if (!inicio) return 0;

  const hoy = new Date();
  let meses = (hoy.getFullYear() - inicio.getFullYear()) * 12 + (hoy.getMonth() - inicio.getMonth());
  if (hoy.getDate() < inicio.getDate()) {
    meses -= 1;
  }

  return meses;
}

export function calcularAntiguedad(isoDate: string): string {
  const mesesTotales = calcularMesesAntiguedad(isoDate);
  if (mesesTotales < 0) return 'Próximo ingreso';
  if (mesesTotales === 0) return 'Reciente (< 1 mes)';

  const anios = Math.floor(mesesTotales / 12);
  const meses = mesesTotales % 12;

  if (anios === 0) {
    return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  }
  if (meses === 0) {
    return `${anios} ${anios === 1 ? 'año' : 'años'}`;
  }
  return `${anios} ${anios === 1 ? 'año' : 'años'}, ${meses} m`;
}

export function calcularAntiguedadPromedio(empleados: Empleado[]): string {
  if (empleados.length === 0) return '—';

  const mesesValidos = empleados
    .map((e) => Math.max(0, calcularMesesAntiguedad(e.fechaIngreso)))
    .reduce((acc, current) => acc + current, 0);

  const promedioMeses = Math.round(mesesValidos / empleados.length);
  if (promedioMeses === 0) return '< 1 mes';

  const anios = Math.floor(promedioMeses / 12);
  const meses = promedioMeses % 12;

  if (anios === 0) return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  if (meses === 0) return `${anios} ${anios === 1 ? 'año' : 'años'}`;
  return `${anios}a ${meses}m`;
}

export function obtenerIniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return '?';
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportarEmpleadosCsv(empleados: Empleado[]): void {
  const headers = ['ID', 'Nombre', 'Puesto', 'Teléfono', 'Fecha de Ingreso'];
  const rows = empleados.map((emp) => [
    escapeCsvCell(emp.id),
    escapeCsvCell(emp.nombre),
    escapeCsvCell(emp.puesto),
    escapeCsvCell(emp.telefono),
    escapeCsvCell(emp.fechaIngreso),
  ]);

  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fechaArchivo = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute('download', `empleados_${fechaArchivo}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}