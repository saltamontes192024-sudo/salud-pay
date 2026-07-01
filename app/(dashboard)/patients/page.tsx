import Link from 'next/link'
import { getPatients } from './actions'
import { createPatient } from './actions'

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; error?: string }>
}) {
  const { search, error } = await searchParams
  const patients = await getPatients(search)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pacientes</h1>
          <p className="text-sm text-gray-500 mt-1">{patients.length} registrado{patients.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => {}}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          aria-controls="new-patient-form"
        >
          + Nuevo paciente
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error === 'invalid_input' && 'Datos inválidos. Revisa el formulario.'}
          {error === 'no_clinic' && 'Tu cuenta no está asociada a ninguna clínica.'}
          {error === 'create_failed' && 'Error al crear el paciente. Intenta de nuevo.'}
        </div>
      )}

      {/* Formulario nuevo paciente */}
      <details id="new-patient-form" className="group">
        <summary className="hidden" />
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Nuevo paciente</h2>
          <form className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre completo <span className="text-red-500">*</span>
              </label>
              <input
                name="full_name"
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
              <input
                name="email"
                type="email"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input
                name="phone"
                type="tel"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                formAction={createPatient}
                className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Guardar paciente
              </button>
            </div>
          </form>
        </div>
      </details>

      {/* Búsqueda */}
      <form method="get" className="flex gap-2">
        <input
          name="search"
          defaultValue={search}
          placeholder="Buscar por nombre o correo..."
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Buscar
        </button>
        {search && (
          <Link
            href="/patients"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Tabla */}
      {patients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-gray-500 text-sm">
            {search ? `Sin resultados para "${search}"` : 'Aún no hay pacientes registrados.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Nombre</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Correo</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Teléfono</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Registrado</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {patients.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{p.full_name}</td>
                  <td className="px-6 py-4 text-gray-600">{p.email ?? '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{p.phone ?? '—'}</td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(p.created_at).toLocaleDateString('es-MX')}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/patients/${p.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
