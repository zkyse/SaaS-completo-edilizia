-- 1. Tabella Tenant (Le varie Imprese Edili che compreranno il SaaS)
create table tenants (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  vat_number text not null unique, -- Partita IVA
  plan text default 'PRO', -- Piano di abbonamento
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tabella Profili Utente (collegati all'autenticazione e al rispettivo Tenant)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  tenant_id uuid references tenants(id) on delete cascade not null,
  full_name text,
  role text check (role in ('ADMIN', 'INGEGNERE', 'OPERAIO')) default 'OPERAIO'
);

-- 3. Tabella Cantieri (I progetti di ogni singola impresa)
create table projects (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete cascade not null,
  name text not null,
  address text,
  status text check (status in ('PROGRAMMATO', 'ATTIVO', 'CHIUSO')) default 'ATTIVO',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ATTIVIAMO LA SICUREZZA DI LIVELLO (Row-Level Security)
-- Questo blcca l'accesso ai dati tra imprese diverse a livello di database
alter table profiles enable row level security;
alter table projects enable row level security;

-- CREIAMO LA REGOLA (POLICY) PER ISOLARE I DATI DEI CANTIERI
-- Un utente loggato può vedere/modificare SOLO i cantieri della sua azienda (stesso tenant_id)
create policy "Gli utenti vedono solo i progetti della propria azienda"
  on projects
  for all
  using (
    tenant_id = (select tenant_id from profiles where profiles.id = auth.uid())
  );