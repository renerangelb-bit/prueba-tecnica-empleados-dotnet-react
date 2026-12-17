import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Moon, Plus, RefreshCw, Sun } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { EmpleadoModal } from './components/EmpleadoModal';
import { EmpleadoTable } from './components/EmpleadoTable';
import { ApiError, empleadosApi } from './services/empleadosApi';
import type { Empleado, EmpleadoPayload } from './types/empleado';
import {
  calcularAntiguedadPromedio,
  exportarEmpleadosCsv,
  formatFecha,
} from './utils/empleadosUtils';

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

export function App() {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPuesto, setSelectedPuesto] = useState<string>('');

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingEmpleado, setEditingEmpleado] = useState<Empleado | null>(null);
  const [deletingEmpleado, setDeletingEmpleado] = useState<Empleado | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    return window.localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    window.localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const cargarEmpleados = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await empleadosApi.getAll(signal);
      setEmpleados(data);
    } catch (error: unknown) {
      if (
        signal?.aborted ||
        ((error instanceof DOMException || error instanceof Error) && error.name === 'AbortError')
      ) {
        return;
      }
      const message = getErrorMessage(error, 'Error al cargar el listado de empleados.');
      setErrorMessage(message);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void cargarEmpleados(controller.signal);
    return () => controller.abort();
  }, [cargarEmpleados]);

  const puestos = useMemo(() => {
    const unicos = new Set(empleados.map((e) => e.puesto));
    return Array.from(unicos).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
  }, [empleados]);

  useEffect(() => {
    if (selectedPuesto && !puestos.includes(selectedPuesto)) {
      setSelectedPuesto('');
    }
  }, [puestos, selectedPuesto]);

  const metricas = useMemo(() => {
    const masReciente =
      empleados.length > 0
        ? [...empleados].sort((a, b) => b.fechaIngreso.localeCompare(a.fechaIngreso))[0]
        : null;

    return {
      total: empleados.length,
      puestosUnicos: puestos.length,
      antiguedadPromedio: calcularAntiguedadPromedio(empleados),
      ultimoIngreso: masReciente,
    };
  }, [empleados, puestos]);

  const handleOpenCreate = () => {
    setEditingEmpleado(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (empleado: Empleado) => {
    setEditingEmpleado(empleado);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEmpleado(null);
  };

  const handleSaveEmpleado = async (payload: EmpleadoPayload) => {
    try {
      if (editingEmpleado) {
        const actualizado = await empleadosApi.update(editingEmpleado.id, payload);
        setEmpleados((prev) =>
          prev.map((item) => (item.id === actualizado.id ? actualizado : item))
        );
        toast.success(`Cambios guardados para ${actualizado.nombre}.`);
      } else {
        const creado = await empleadosApi.create(payload);
        setEmpleados((prev) => [...prev, creado]);
        toast.success(`${creado.nombre} fue agregado al directorio.`);
      }
      handleCloseForm();
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'No se pudo guardar el registro.');
      toast.error(message);
      throw error;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmpleado) return;
    setIsDeleting(true);
    try {
      await empleadosApi.remove(deletingEmpleado.id);
      setEmpleados((prev) => prev.filter((item) => item.id !== deletingEmpleado.id));
      toast.success(`Se eliminó el registro de ${deletingEmpleado.nombre}.`);
      setDeletingEmpleado(null);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'No se pudo eliminar el registro.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCsv = (registros: Empleado[]) => {
    exportarEmpleadosCsv(registros);
    toast.success(`Archivo CSV exportado (${registros.length} registros).`);
  };

  const handleCopyPhone = (telefono: string) => {
    void navigator.clipboard.writeText(telefono);
    toast.info(`Teléfono ${telefono} copiado al portapapeles.`);
  };

  const apiStatus = loading ? 'checking' : errorMessage ? 'offline' : 'online';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <Toaster position="bottom-right" theme={isDark ? 'dark' : 'light'} richColors />

      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-800 text-xs font-bold tracking-tight text-white dark:bg-teal-600">
              DP
            </div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                Directorio de Personal
              </h1>
              <span
                className="hidden items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 sm:inline-flex dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                title="Estado de conexión con el servidor"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    apiStatus === 'online'
                      ? 'bg-emerald-500'
                      : apiStatus === 'offline'
                        ? 'bg-red-500'
                        : 'animate-pulse bg-amber-500'
                  }`}
                />
                {apiStatus === 'online'
                  ? 'Sincronizado'
                  : apiStatus === 'offline'
                    ? 'Sin conexión'
                    : 'Conectando'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label="Cambiar tema"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => void cargarEmpleados()}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              title="Recargar registros"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-800 px-3.5 text-sm font-medium text-white transition hover:bg-teal-900 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" />
              <span>Nuevo empleado</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {errorMessage && (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void cargarEmpleados()}
              className="shrink-0 rounded-md bg-red-100 px-3 py-1 text-xs font-semibold text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-200"
            >
              Reintentar
            </button>
          </div>
        )}

        <section
          aria-label="Resumen del personal"
          className="grid grid-cols-2 divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Personal activo
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {loading ? '—' : metricas.total}
            </p>
          </div>

          <div className="border-l border-zinc-200 px-4 py-3.5 sm:border-l-0 dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Puestos distintos
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {loading ? '—' : metricas.puestosUnicos}
            </p>
          </div>

          <div className="px-4 py-3.5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Antigüedad promedio
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {loading ? '—' : metricas.antiguedadPromedio}
            </p>
          </div>

          <div className="border-l border-zinc-200 px-4 py-3.5 sm:border-l-0 dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Último ingreso
            </p>
            {loading || !metricas.ultimoIngreso ? (
              <p className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">—</p>
            ) : (
              <div className="mt-1">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {metricas.ultimoIngreso.nombre}
                </p>
                <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  {formatFecha(metricas.ultimoIngreso.fechaIngreso)}
                </p>
              </div>
            )}
          </div>
        </section>

        <EmpleadoTable
          empleados={empleados}
          loading={loading}
          searchTerm={searchTerm}
          selectedPuesto={selectedPuesto}
          puestos={puestos}
          onSearchChange={setSearchTerm}
          onPuestoChange={setSelectedPuesto}
          onEdit={handleOpenEdit}
          onDelete={setDeletingEmpleado}
          onExportCsv={handleExportCsv}
          onCopyPhone={handleCopyPhone}
        />
      </main>

      <EmpleadoModal
        isOpen={isFormOpen}
        empleado={editingEmpleado}
        onClose={handleCloseForm}
        onSubmit={handleSaveEmpleado}
      />

      <ConfirmDeleteModal
        empleado={deletingEmpleado}
        isDeleting={isDeleting}
        onCancel={() => setDeletingEmpleado(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;