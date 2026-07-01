import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAppointment } from '../../appointments/actions'

async function getPatientWithAppointments(id: string) {
  const supabase = await createClient()

  const { data: patient } = await supabase
    .from('patients')
    .select('id, full_name, email, phone, created_at')
    .eq('id', id)
    .single()

  if (!patient) return null

  const { data: appointments } = await supabase
    .from('appointments')
    .select('id, service_name, scheduled_at, status')
    .eq('patient_id', id)
    .order('scheduled_at', { ascending: false })

  return { patient, appointments: appointments ?? [] }
}

const statusLabel: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
}

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await getPatientWithAppointments(id)

  if (!data) notFound()

  const { patient, appointments } = data

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/patients" className="text-sm text-blue-600 hover:underline">
            ← Pacientes
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{patient.full_name}</h1>
          <div className="flex gap-4 mt-1 text-sm text-gray-500">
            {patient.email && <span>{patient.email}</span>}
            {patient.phone && <span>{patient.phone}</span>}
          </div>
        </div>
      </div>

      {/* Nueva cita */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Agendar cita</h2>
        <form className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input type="hidden" name="patient_id" value={patient.id} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Servicio <span className="text-red-500">*</span>
            </label>
            <input
              name="service_name"
              required
              placeholder="Ej. Consulta general"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha y hora <span className="text-red-500">*</span>
            </label>
            <input
              name="scheduled_at"
              type="datetime-local"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              formAction={createAppointment}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Agendar
            </button>
          </div>
        </form>
      </div>

      {/* Historial de citas */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          Citas ({appointments.length})
        </h2>
        {appointments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white py-12 text-center">
            <p className="text-gray-500 text-sm">Sin citas registradas.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Servicio</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Fecha</th>
                  <th className="px-6 py-3 text-left font-medium text-gray-500">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{a.service_name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(a.scheduled_at).toLocaleString('es-MX', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[a.status]}`}>
                        {statusLabel[a.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
