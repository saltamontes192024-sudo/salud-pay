'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe/client'

const createInvoiceSchema = z.object({
  appointmentId: z.string().uuid(),
  amountCents: z.number().int().positive(),
})

function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

export async function createInvoiceForAppointment(
  appointmentId: string,
  amountCents: number
): Promise<{ url: string }> {
  const parsed = createInvoiceSchema.parse({ appointmentId, amountCents })

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('No autenticado')

  const { data: profile } = await supabase
    .from('profiles')
    .select('clinic_id, role')
    .eq('id', user.id)
    .single()

  if (!profile?.clinic_id || !['admin', 'staff'].includes(profile.role)) {
    throw new Error('No autorizado')
  }

  const { data: appointment } = await supabase
    .from('appointments')
    .select('id, patient_id, service_name')
    .eq('id', parsed.appointmentId)
    .eq('clinic_id', profile.clinic_id)
    .single()

  if (!appointment) throw new Error('Cita no encontrada')

  const { data: invoice, error: insertError } = await supabase
    .from('invoices')
    .insert({
      clinic_id: profile.clinic_id,
      patient_id: appointment.patient_id,
      appointment_id: appointment.id,
      amount_cents: parsed.amountCents,
      currency: 'usd',
      status: 'pending',
    })
    .select('id')
    .single()

  if (insertError || !invoice) {
    throw new Error(insertError?.message ?? 'No se pudo crear la factura')
  }

  const baseUrl = getBaseUrl()

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: parsed.amountCents,
            product_data: { name: appointment.service_name },
          },
        },
      ],
      metadata: {
        invoice_id: invoice.id,
        clinic_id: profile.clinic_id,
        appointment_id: appointment.id,
      },
      success_url: `${baseUrl}/appointments?invoice=paid`,
      cancel_url: `${baseUrl}/appointments?invoice=cancelled`,
    })

    if (!session.url) throw new Error('Stripe no devolvió una URL de Checkout')

    const { error: updateError } = await supabase
      .from('invoices')
      .update({
        stripe_payment_intent_id:
          typeof session.payment_intent === 'string' ? session.payment_intent : null,
      })
      .eq('id', invoice.id)

    if (updateError) throw new Error(updateError.message)

    return { url: session.url }
  } catch (err) {
    await supabase.from('invoices').update({ status: 'failed' }).eq('id', invoice.id)
    throw err
  }
}
