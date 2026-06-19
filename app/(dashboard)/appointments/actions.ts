'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const appointmentSchema = z.object({
  patient_id: z.string().uuid(),
  service_name: z.string().min(2, 'Servicio requerido'),
  scheduled_at: z.string().datetime({ local: true }),
})

export async function createAppointment(formData: FormData) {
  const parsed = appointmentSchema.safeParse({
    patient_id: formData.get('patient_id'),
    service_name: formData.get('service_name'),
    scheduled_at: formData.get('scheduled_at'),
  })

  if (!parsed.success) {
    redirect('back')
  }

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('clinic_id')
    .eq('id', (await supabase.auth.getUser()).data.user!.id)
    .single()

  if (!profile?.clinic_id) redirect('back')

  const { error } = await supabase.from('appointments').insert({
    patient_id: parsed.data.patient_id,
    service_name: parsed.data.service_name,
    scheduled_at: new Date(parsed.data.scheduled_at).toISOString(),
    clinic_id: profile.clinic_id,
  })

  if (error) redirect('back')

  revalidatePath(`/patients/${parsed.data.patient_id}`)
  revalidatePath('/appointments')
}
