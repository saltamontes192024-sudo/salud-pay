import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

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

async function getAppointments() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('appointments')
    .select('id, service_name, scheduled_at, status, patients(id, full_name)')
    .order('scheduled_at', { ascending: false })
  return data ?? []
}

export default async function AppointmentsPage() {
  const appointments = await getAppointments()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Citas</h1>
        <p className="text-sm text-gray-500 mt-1">{appointments.length} cita{appointments.length !== 1 ? 's' : ''}</p>
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-gray-500 text-sm">Sin citas registradas. Agéndala desde un paciente.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Paciente</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Servicio</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Fecha</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {appointments.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      href={`/patients/${a.patients?.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {a.patients?.full_name ?? '—'}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-gray-900">{a.service_name}</td>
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
  )
}
