import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  Download,
  Pencil,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import type { Empleado } from '../types/empleado';
import {
  calcularAntiguedad,
  formatFecha,
  obtenerIniciales,
} from '../utils/empleadosUtils';

type SortField = 'id' | 'nombre' | 'puesto' | 'fechaIngreso';
type SortDirection = 'asc' | 'desc';

interface EmpleadoTableProps {
  empleados: Empleado[];
  loading: boolean;
  searchTerm: string;
  selectedPuesto: string;
  puestos: string[];
  onSearchChange: (value: string) => void;
  onPuestoChange: (value: string) => void;
  onEdit: (empleado: Empleado) => void;
  onDelete: (empleado: Empleado) => void;
  onExportCsv: (registros: Empleado[]) => void;
  onCopyPhone: (telefono: string) => void;
}

export function EmpleadoTable({
  empleados,
  loading,
  searchTerm,
  selectedPuesto,
  puestos,
  onSearchChange,
  onPuestoChange,
  onEdit,
  onDelete,
  onExportCsv,
  onCopyPhone,
}: EmpleadoTableProps) {
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filtradosYOrdenados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = empleados.filter((emp) => {
      const matchesPuesto = !selectedPuesto || emp.puesto === selectedPuesto;
      if (!matchesPuesto) return false;
      if (!query) return true;

      return (
        emp.nombre.toLowerCase().includes(query) ||
        emp.puesto.toLowerCase().includes(query) ||
        emp.telefono.toLowerCase().includes(query) ||
        String(emp.id).includes(query)
      );
    });

    const factor = sortDirection === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      switch (sortField) {
        case 'id':
          return (a.id - b.id) * factor;
        case 'nombre':
          return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }) * factor;
        case 'puesto':
          return a.puesto.localeCompare(b.puesto, 'es', { sensitivity: 'base' }) * factor;
        case 'fechaIngreso':
          return a.fechaIngreso.localeCompare(b.fechaIngreso) * factor;
      }
    });
  }, [empleados, searchTerm, selectedPuesto, sortField, sortDirection]);

  const handleCopy = (empleado: Empleado) => {
    onCopyPhone(empleado.telefono);
    setCopiedId(empleado.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === empleado.id ? null : current));
    }, 1600);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
    );
  };

  const hasActiveFilters = searchTerm.trim().length > 0 || selectedPuesto.length > 0;

  return (
    <section className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por nombre, puesto, teléfono o ID..."
              className="w-full rounded-md border border-zinc-300 bg-white py-1.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-500"
            />
          </div>

          <select
            value={selectedPuesto}
            onChange={(e) => onPuestoChange(e.target.value)}
            aria-label="Filtrar por puesto"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-700 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 focus:outline-none sm:w-52 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:border-teal-500"
          >
            <option value="">Todos los puestos</option>
            {puestos.map((puesto) => (
              <option key={puesto} value={puesto}>
                {puesto}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onPuestoChange('');
              }}
              className="self-start text-xs font-medium text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline sm:self-center dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {filtradosYOrdenados.length} de {empleados.length} registros
          </span>
          <button
            type="button"
            onClick={() => onExportCsv(filtradosYOrdenados)}
            disabled={loading || filtradosYOrdenados.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-44 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="h-3 w-28 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/70" />
                </div>
              </div>
              <div className="hidden h-3.5 w-24 animate-pulse rounded bg-zinc-100 sm:block dark:bg-zinc-800" />
              <div className="hidden h-3.5 w-28 animate-pulse rounded bg-zinc-100 md:block dark:bg-zinc-800" />
              <div className="h-7 w-28 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
            </div>
          ))}
        </div>
      ) : filtradosYOrdenados.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950">
            <Users className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            {empleados.length === 0
              ? 'Todavía no hay empleados registrados'
              : 'Sin coincidencias para los filtros actuales'}
          </p>
          <p className="max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
            {empleados.length === 0
              ? 'Agrega el primer registro con el botón "Nuevo empleado" en la parte superior.'
              : 'Prueba modificando el texto de búsqueda o seleccionando otro puesto.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="w-20 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    ID
                    {renderSortIcon('id')}
                  </button>
                </th>
                <th className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('nombre')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    Empleado
                    {renderSortIcon('nombre')}
                  </button>
                </th>
                <th className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('puesto')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    Puesto
                    {renderSortIcon('puesto')}
                  </button>
                </th>
                <th className="px-4 py-2.5">Teléfono</th>
                <th className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('fechaIngreso')}
                    className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-200"
                  >
                    Ingreso
                    {renderSortIcon('fechaIngreso')}
                  </button>
                </th>
                <th className="px-4 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {filtradosYOrdenados.map((empleado) => (
                <tr
                  key={empleado.id}
                  className="group transition-colors hover:bg-zinc-50/90 dark:hover:bg-zinc-800/40"
                >
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {String(empleado.id).padStart(3, '0')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                      >
                        {obtenerIniciales(empleado.nombre)}
                      </span>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">
                        {empleado.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-200">
                      {empleado.puesto}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleCopy(empleado)}
                      className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-xs tabular-nums text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      title="Copiar teléfono"
                    >
                      <span>{empleado.telefono}</span>
                      {copiedId === empleado.id ? (
                        <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      ) : (
                        <Copy className="h-3 w-3 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-sm tabular-nums text-zinc-800 dark:text-zinc-200">
                        {formatFecha(empleado.fechaIngreso)}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {calcularAntiguedad(empleado.fechaIngreso)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(empleado)}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(empleado)}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}