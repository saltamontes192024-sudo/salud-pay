-- Clínicas
create table clinics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- Perfiles (extiende auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  clinic_id uuid references clinics(id),
  role text check (role in ('admin', 'staff', 'patient')) not null default 'patient',
  full_name text,
  created_at timestamptz default now()
);

-- Pacientes
create table patients (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) not null,
  profile_id uuid references profiles(id),
  full_name text not null,
  email text,
  phone text,
  created_at timestamptz default now()
);

-- Citas
create table appointments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) not null,
  patient_id uuid references patients(id) not null,
  service_name text not null,
  scheduled_at timestamptz not null,
  status text check (status in ('pending', 'confirmed', 'completed', 'cancelled')) default 'pending',
  created_at timestamptz default now()
);

-- Facturas (pagos únicos)
create table invoices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) not null,
  patient_id uuid references patients(id) not null,
  appointment_id uuid references appointments(id),
  amount_cents integer not null,
  currency text default 'usd',
  status text check (status in ('draft', 'pending', 'paid', 'failed', 'refunded')) default 'draft',
  stripe_payment_intent_id text unique,
  created_at timestamptz default now()
);

-- Suscripciones (planes mensuales)
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid references clinics(id) not null,
  patient_id uuid references patients(id) not null,
  plan_name text not null,
  stripe_subscription_id text unique,
  status text check (status in ('active', 'past_due', 'cancelled', 'incomplete')) default 'incomplete',
  current_period_end timestamptz,
  created_at timestamptz default now()
);

-- ================================================================
-- Trigger: crear perfil automáticamente al registrar usuario
-- ================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ================================================================
-- RLS
-- ================================================================
alter table clinics enable row level security;
alter table profiles enable row level security;
alter table patients enable row level security;
alter table appointments enable row level security;
alter table invoices enable row level security;
alter table subscriptions enable row level security;

-- Perfil: cada usuario solo ve y edita el suyo
create policy "profiles: own row" on profiles
  for all using (id = auth.uid());

-- Helper: obtener clinic_id del usuario autenticado
create or replace function my_clinic_id()
returns uuid
language sql stable
as $$
  select clinic_id from profiles where id = auth.uid()
$$;

-- Helper: obtener rol del usuario autenticado
create or replace function my_role()
returns text
language sql stable
as $$
  select role from profiles where id = auth.uid()
$$;

-- Patients
create policy "patients: clinic members" on patients
  for select using (clinic_id = my_clinic_id());

create policy "patients: staff/admin insert" on patients
  for insert with check (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

create policy "patients: staff/admin update" on patients
  for update using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

-- Appointments
create policy "appointments: staff/admin see all" on appointments
  for select using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

create policy "appointments: patient sees own" on appointments
  for select using (
    clinic_id = my_clinic_id()
    and my_role() = 'patient'
    and patient_id in (select id from patients where profile_id = auth.uid())
  );

create policy "appointments: staff/admin mutate" on appointments
  for all using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

-- Invoices
create policy "invoices: staff/admin see all" on invoices
  for select using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

create policy "invoices: patient sees own" on invoices
  for select using (
    clinic_id = my_clinic_id()
    and my_role() = 'patient'
    and patient_id in (select id from patients where profile_id = auth.uid())
  );

create policy "invoices: staff/admin mutate" on invoices
  for all using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

-- Subscriptions
create policy "subscriptions: staff/admin see all" on subscriptions
  for select using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );

create policy "subscriptions: patient sees own" on subscriptions
  for select using (
    clinic_id = my_clinic_id()
    and my_role() = 'patient'
    and patient_id in (select id from patients where profile_id = auth.uid())
  );

create policy "subscriptions: staff/admin mutate" on subscriptions
  for all using (
    clinic_id = my_clinic_id() and my_role() in ('admin', 'staff')
  );
