'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const patientSchema = z.object({
  full_name: z.string().min(2, 'Nombre muy corto'),
  email: z.string().email('Correo inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
})

export async function getPatients(search?: string) {
  const supabase = await createClient()

  let query = supabase
    .from('patients')
    .select('id, full_name, email, phone, created_at')
    .order('created_at', { ascending: false })

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data, error } = await query

  if (error) throw new Error(error.message)
  return data ?? []
}

export async function createPatient(formData: FormData) {
  const parsed = patientSchema.safeParse({
    full_name: formData.get('full_name'),
    email: formData.get('email') || undefined,
    phone: formData.get('phone') || undefined,
  })

  if (!parsed.success) {
    redirect('/patients?error=invalid_input')
  }

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('clinic_id')
    .eq('id', (await supabase.auth.getUser()).data.user!.id)
    .single()

  if (!profile?.clinic_id) {
    redirect('/patients?error=no_clinic')
  }

  const { error } = await supabase.from('patients').insert({
    ...parsed.data,
    email: parsed.data.email || null,
    clinic_id: profile.clinic_id,
  })

  if (error) redirect('/patients?error=create_failed')

  revalidatePath('/patients')
}
