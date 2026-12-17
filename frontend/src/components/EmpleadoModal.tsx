import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { ApiError } from '../services/empleadosApi';
import type { Empleado, EmpleadoPayload } from '../types/empleado';

interface EmpleadoModalProps {
  isOpen: boolean;
  empleado: Empleado | null;
  onClose: () => void;
  onSubmit: (data: EmpleadoPayload) => Promise<void>;
}

const VALID_FIELDS: ReadonlyArray<keyof EmpleadoPayload> = [
  'nombre',
  'telefono',
  'puesto',
  'fechaIngreso',
];

export function EmpleadoModal({
  isOpen,
  empleado,
  onClose,
  onSubmit,
}: EmpleadoModalProps) {
  const isEditing = empleado !== null;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EmpleadoPayload>({
    defaultValues: {
      nombre: '',
      telefono: '',
      puesto: '',
      fechaIngreso: '',
    },
  });

  const nombreValue = watch('nombre') ?? '';
  const telefonoValue = watch('telefono') ?? '';
  const puestoValue = watch('puesto') ?? '';

  useEffect(() => {
    if (!isOpen) return;

    if (empleado) {
      reset({
        nombre: empleado.nombre,
        telefono: empleado.telefono,
        puesto: empleado.puesto,
        fechaIngreso: empleado.fechaIngreso,
      });
    } else {
      reset({
        nombre: '',
        telefono: '',
        puesto: '',
        fechaIngreso: new Date().toISOString().slice(0, 10),
      });
    }
  }, [isOpen, empleado, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (data: EmpleadoPayload) => {
    try {
      await onSubmit({
        nombre: data.nombre.trim(),
        telefono: data.telefono.trim(),
        puesto: data.puesto.trim(),
        fechaIngreso: data.fechaIngreso,
      });
    } catch (error: unknown) {
      if (error instanceof ApiError && error.validationErrors) {
        for (const [serverField, messages] of Object.entries(error.validationErrors)) {
          const matchedField = VALID_FIELDS.find(
            (field) => field.toLowerCase() === serverField.toLowerCase()
          );
          if (matchedField && messages.length > 0) {
            setError(matchedField, { type: 'server', message: messages[0] });
          }
        }
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="empleado-drawer-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
          <div>
            <h2
              id="empleado-drawer-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {isEditing ? 'Editar empleado' : 'Nuevo empleado'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {isEditing
                ? `Registro #${String(empleado.id).padStart(3, '0')} · Modifica los datos necesarios.`
                : 'Completa los campos obligatorios para dar de alta al colaborador.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Cerrar panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="flex flex-1 flex-col justify-between overflow-y-auto"
          noValidate
        >
          <div className="space-y-5 px-6 py-6">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="nombre"
                  className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Nombre completo <span className="text-red-500">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {nombreValue.length}/120
                </span>
              </div>
              <input
                id="nombre"
                type="text"
                maxLength={120}
                autoFocus
                placeholder="Ej. Ana Sofía Martínez López"
                {...register('nombre', {
                  required: 'El nombre es obligatorio.',
                  validate: (value) =>
                    value.trim().length >= 2 || 'El nombre debe tener al menos 2 caracteres.',
                  maxLength: {
                    value: 120,
                    message: 'El nombre no puede exceder los 120 caracteres.',
                  },
                })}
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-2 focus:outline-none dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
                  errors.nombre
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-zinc-300 focus:border-teal-700 focus:ring-teal-700/15 dark:border-zinc-700 dark:focus:border-teal-500'
                }`}
              />
              {errors.nombre && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.nombre.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="puesto"
                  className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Puesto <span className="text-red-500">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {puestoValue.length}/80
                </span>
              </div>
              <input
                id="puesto"
                type="text"
                maxLength={80}
                placeholder="Ej. Desarrollador Backend"
                {...register('puesto', {
                  required: 'El puesto es obligatorio.',
                  validate: (value) =>
                    value.trim().length >= 2 || 'El puesto debe tener al menos 2 caracteres.',
                  maxLength: {
                    value: 80,
                    message: 'El puesto no puede exceder los 80 caracteres.',
                  },
                })}
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:ring-2 focus:outline-none dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
                  errors.puesto
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-zinc-300 focus:border-teal-700 focus:ring-teal-700/15 dark:border-zinc-700 dark:focus:border-teal-500'
                }`}
              />
              {errors.puesto && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.puesto.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="telefono"
                  className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Teléfono de contacto <span className="text-red-500">*</span>
                </label>
                <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {telefonoValue.length}/20
                </span>
              </div>
              <input
                id="telefono"
                type="tel"
                maxLength={20}
                placeholder="Ej. 4491234567"
                {...register('telefono', {
                  required: 'El teléfono es obligatorio.',
                  minLength: {
                    value: 7,
                    message: 'El teléfono debe tener al menos 7 caracteres.',
                  },
                  maxLength: {
                    value: 20,
                    message: 'El teléfono no puede exceder los 20 caracteres.',
                  },
                  pattern: {
                    value: /^[0-9+\-\s()]+$/,
                    message: 'Usa solo números, espacios y los símbolos +, -, (, ).',
                  },
                })}
                className={`w-full rounded-md border bg-white px-3 py-2 font-mono text-sm text-zinc-900 placeholder:font-sans placeholder:text-zinc-400 focus:ring-2 focus:outline-none dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
                  errors.telefono
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-zinc-300 focus:border-teal-700 focus:ring-teal-700/15 dark:border-zinc-700 dark:focus:border-teal-500'
                }`}
              />
              {errors.telefono && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.telefono.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="fechaIngreso"
                className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
              >
                Fecha de ingreso <span className="text-red-500">*</span>
              </label>
              <input
                id="fechaIngreso"
                type="date"
                {...register('fechaIngreso', {
                  required: 'La fecha de ingreso es obligatoria.',
                })}
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:ring-2 focus:outline-none dark:bg-zinc-950 dark:text-zinc-100 ${
                  errors.fechaIngreso
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-zinc-300 focus:border-teal-700 focus:ring-teal-700/15 dark:border-zinc-700 dark:focus:border-teal-500'
                }`}
              />
              {errors.fechaIngreso && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {errors.fechaIngreso.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-200 bg-zinc-50/80 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-teal-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-900 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {isSubmitting
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Registrar empleado'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}