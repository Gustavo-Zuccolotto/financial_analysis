-- Empresas: research group partner companies
create table empresas (
  id   uuid primary key default gen_random_uuid(),
  nome text not null,
  sigla text not null unique
);

-- Contratos: time-bounded contracts per company + research area
create table contratos (
  id           uuid    primary key default gen_random_uuid(),
  empresa_id   uuid    not null references empresas(id) on delete restrict,
  area         text    not null,
  data_inicio  date    not null,
  data_fim     date    not null,
  valor_cota   numeric(12,2) not null,
  horas_semana integer not null default 20
);

-- Projetos: projects linked to a company; area must match a contract
create table projetos (
  id                  uuid primary key default gen_random_uuid(),
  codigo              text not null unique,  -- e.g. "L001", "AB003"
  empresa_id          uuid not null references empresas(id) on delete restrict,
  area                text not null,
  clockify_project_id text unique  -- Clockify project ID for API sync
);

-- Membros: team members linked to Supabase auth users
create table membros (
  id               uuid    primary key default gen_random_uuid(),
  sigla            text    not null unique,
  nome             text    not null,
  auth_user_id     uuid    unique references auth.users(id) on delete set null,
  is_admin         boolean not null default false,
  clockify_user_id text    unique  -- Clockify user ID for API sync
);

-- SalariosMembros: salary history; effective from data_inicio onwards
create table salarios_membros (
  id          uuid    primary key default gen_random_uuid(),
  membro_id   uuid    not null references membros(id) on delete restrict,
  data_inicio date    not null,
  salario     numeric(10,2) not null,
  custo_hora  numeric(8,2)  not null,
  unique (membro_id, data_inicio)
);

-- Alocacao: time-windowed allocation of a member to a project
-- When hours or project changes: set data_fim on current row, insert new row
create table alocacao (
  id           uuid    primary key default gen_random_uuid(),
  membro_id    uuid    not null references membros(id) on delete restrict,
  projeto_id   uuid    not null references projetos(id) on delete restrict,
  data_inicio  date    not null,
  data_fim     date,  -- null = currently active
  horas_semana integer not null
);

-- Clockify: actual hours worked, synced from Clockify API
create table clockify (
  id                uuid    primary key default gen_random_uuid(),
  clockify_entry_id text    unique,  -- original Clockify entry ID; used for upsert idempotency
  membro_id         uuid    not null references membros(id) on delete restrict,
  projeto_id        uuid    not null references projetos(id) on delete restrict,
  data              date    not null,
  horas_reais       numeric(6,2) not null
);

-- Indexes on foreign key columns (PostgreSQL does not auto-index FKs)
create index on contratos (empresa_id);
create index on projetos (empresa_id);
create index on salarios_membros (membro_id);
create index on alocacao (membro_id);
create index on alocacao (projeto_id);
create index on clockify (membro_id);
create index on clockify (projeto_id);
create index on clockify (data);
