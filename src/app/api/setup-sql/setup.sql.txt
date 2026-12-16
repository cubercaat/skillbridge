-- One-shot setup: schema (0001_init.sql) + reference data (seed.sql). Paste into the Supabase SQL editor and Run.
-- SkillBridge — initial schema
-- PostgreSQL / Supabase. Run with: supabase db push   (or paste into the SQL editor)
-- Every table has RLS enabled. Sensitive state changes go through SECURITY DEFINER
-- functions that check auth.uid(), so the browser can never write them directly.

create extension if not exists pg_trgm;
create extension if not exists citext;

-- ───────────────────────── Enums ─────────────────────────
create type account_intent   as enum ('freelancer','client','both');
create type user_role        as enum ('user','moderator','admin');
create type account_status   as enum ('active','suspended','deleted');
create type availability_t   as enum ('available','limited','unavailable');
create type experience_level as enum ('entry','intermediate','expert');
create type pay_type         as enum ('fixed','hourly');
create type job_status       as enum ('draft','open','closed','filled');
create type application_status as enum ('pending','under_review','shortlisted','accepted','rejected','withdrawn');
create type service_status   as enum ('active','paused','deleted','removed');
create type package_tier     as enum ('basic','standard','premium');
create type task_status      as enum ('draft','published','accepted','in_progress','submitted','under_review','revision_requested','approved','completed','cancelled');
create type submission_status as enum ('submitted','under_review','revision_requested','approved','rejected');
create type project_status   as enum ('active','in_progress','under_review','revision','completed','cancelled','disputed');
create type milestone_status as enum ('pending','in_progress','submitted','approved');
create type order_status     as enum ('created','payment_pending','payment_confirmed','in_progress','delivery_submitted','client_review','revision_requested','approved','completed','cancelled','disputed');
create type txn_status       as enum ('pending','succeeded','failed','refunded');
create type txn_kind         as enum ('order_payment','project_payment','task_payment','refund','payout','commission');
create type ledger_account   as enum ('client_escrow','freelancer_pending','freelancer_available','platform_revenue','payout_clearing','external');
create type payout_status    as enum ('requested','approved','paid','rejected');
create type ticket_status    as enum ('open','in_progress','waiting_for_user','resolved','closed');
create type ticket_priority  as enum ('low','normal','high','urgent');
create type report_status    as enum ('open','reviewing','actioned','dismissed');
create type dispute_status   as enum ('open','reviewing','resolved_client','resolved_freelancer','closed');
create type saved_kind       as enum ('job','freelancer','service','task');

-- ───────────────────────── Helpers ─────────────────────────
-- array_to_string is only STABLE; generated columns need an IMMUTABLE wrapper.
create or replace function arr_text(text[]) returns text language sql immutable parallel safe as $$ select array_to_string($1, ' ') $$;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────────────────── Users & profiles ─────────────────────────
create table users (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext not null unique,
  role user_role not null default 'user',
  status account_status not null default 'active',
  is_adult_confirmed boolean not null default false,   -- required before paid work / payouts
  identity_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  username citext not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  full_name text not null check (length(full_name) between 2 and 80),
  headline text check (length(headline) <= 120),
  about text check (length(about) <= 4000),
  avatar_url text,
  cover_url text,
  country text,
  city text,
  languages text[] not null default '{}',
  preferred_language text not null default 'en' check (preferred_language in ('en','uz','ru')),
  intent account_intent not null default 'both',
  active_mode text not null default 'freelancer' check (active_mode in ('freelancer','client')),
  hourly_rate numeric(10,2) check (hourly_rate >= 0),
  availability availability_t not null default 'available',
  experience jsonb not null default '[]',
  education jsonb not null default '[]',
  certifications jsonb not null default '[]',
  is_public boolean not null default true,
  onboarding_step int not null default 0,
  rating_avg numeric(3,2) not null default 0,
  rating_count int not null default 0,
  completed_count int not null default 0,
  profile_views int not null default 0,
  search tsvector generated always as (
    to_tsvector('simple', coalesce(full_name,'') || ' ' || coalesce(headline,'') || ' ' || coalesce(about,''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_search_idx on profiles using gin(search);
create index profiles_country_idx on profiles(country);
create trigger profiles_touch before update on profiles for each row execute function touch_updated_at();

create table categories (
  id serial primary key,
  slug text not null unique,
  name_en text not null, name_uz text not null, name_ru text not null,
  icon text, sort int not null default 0, is_active boolean not null default true
);

create table skills (
  id serial primary key,
  name citext not null unique,
  category_id int references categories(id)
);
create table user_skills (
  user_id uuid references profiles(user_id) on delete cascade,
  skill_id int references skills(id) on delete cascade,
  level experience_level not null default 'intermediate',
  primary key (user_id, skill_id)
);

-- Create users + profiles rows when someone signs up through Supabase Auth.
create or replace function handle_new_auth_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare uname text;
begin
  insert into users(id, email) values (new.id, new.email);
  uname := lower(coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text,1,8)));
  insert into profiles(user_id, username, full_name, country, preferred_language, intent)
  values (new.id, uname,
          coalesce(new.raw_user_meta_data->>'full_name', uname),
          new.raw_user_meta_data->>'country',
          coalesce(new.raw_user_meta_data->>'language','en'),
          coalesce((new.raw_user_meta_data->>'intent')::account_intent,'both'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_auth_user();

create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from users where id = auth.uid() and role in ('admin','moderator') and status = 'active')
$$;
create or replace function is_active_user() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from users where id = auth.uid() and status = 'active')
$$;

-- ───────────────────────── Portfolio ─────────────────────────
create table portfolios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table portfolio_items (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references portfolios(id) on delete cascade,
  title text not null check (length(title) between 3 and 120),
  description text check (length(description) <= 3000),
  category_id int references categories(id),
  images text[] not null default '{}' check (cardinality(images) <= 10),
  external_url text check (external_url is null or external_url ~* '^https://[^\s/$.?#].[^\s]*$'),
  technologies text[] not null default '{}',
  completed_on date,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Jobs ─────────────────────────
create table jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references profiles(user_id) on delete cascade,
  title text not null check (length(title) between 8 and 140),
  description text not null check (length(description) between 30 and 10000),
  category_id int not null references categories(id),
  skills text[] not null default '{}',
  pay_type pay_type not null,
  budget_min numeric(12,2) not null check (budget_min > 0),
  budget_max numeric(12,2) not null check (budget_max >= budget_min),
  currency char(3) not null default 'USD',
  deadline date,
  experience experience_level not null default 'intermediate',
  duration text,
  is_remote boolean not null default true,
  location text,
  attachments text[] not null default '{}',
  status job_status not null default 'open',
  applications_count int not null default 0,
  is_removed boolean not null default false,
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title,'')),'A') ||
    setweight(to_tsvector('simple', arr_text(skills)),'B') ||
    setweight(to_tsvector('simple', coalesce(description,'')),'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_search_idx on jobs using gin(search);
create index jobs_status_created_idx on jobs(status, created_at desc);
create index jobs_category_idx on jobs(category_id);
create index jobs_client_idx on jobs(client_id);
create trigger jobs_touch before update on jobs for each row execute function touch_updated_at();

create table job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  freelancer_id uuid not null references profiles(user_id) on delete cascade,
  cover_letter text not null check (length(cover_letter) between 50 and 5000),
  proposed_amount numeric(12,2) not null check (proposed_amount > 0),
  delivery_days int not null check (delivery_days between 1 and 365),
  portfolio_item_ids uuid[] not null default '{}',
  status application_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, freelancer_id)
);
create index job_applications_freelancer_idx on job_applications(freelancer_id, created_at desc);
create trigger job_applications_touch before update on job_applications for each row execute function touch_updated_at();

-- ───────────────────────── Services ─────────────────────────
create table services (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles(user_id) on delete cascade,
  title text not null check (length(title) between 10 and 120),
  description text not null check (length(description) between 50 and 8000),
  category_id int not null references categories(id),
  skills text[] not null default '{}',
  cover_url text,
  faq jsonb not null default '[]',
  status service_status not null default 'active',
  rating_avg numeric(3,2) not null default 0,
  rating_count int not null default 0,
  orders_count int not null default 0,
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title,'')),'A') ||
    setweight(to_tsvector('simple', coalesce(description,'')),'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index services_search_idx on services using gin(search);
create index services_cat_idx on services(category_id, status);
create trigger services_touch before update on services for each row execute function touch_updated_at();

create table service_packages (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id) on delete cascade,
  tier package_tier not null,
  name text not null,
  description text,
  price numeric(12,2) not null check (price >= 5),
  delivery_days int not null check (delivery_days between 1 and 90),
  revisions int not null default 1 check (revisions between 0 and 20),
  features text[] not null default '{}',
  unique (service_id, tier)
);
create table service_images (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id) on delete cascade,
  url text not null,
  sort int not null default 0
);

-- ───────────────────────── Microtasks ─────────────────────────
create table microtasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references users(id) on delete cascade,
  title text not null check (length(title) between 8 and 120),
  requirements text not null check (length(requirements) between 30 and 5000),
  category_id int not null references categories(id),
  payment numeric(10,2) not null check (payment >= 1),
  currency char(3) not null default 'USD',
  deadline timestamptz not null,
  capacity int not null default 1 check (capacity between 1 and 500),   -- 1 = exclusive
  accepted_count int not null default 0,
  status task_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (accepted_count <= capacity)
);
create index microtasks_status_idx on microtasks(status, deadline);
create trigger microtasks_touch before update on microtasks for each row execute function touch_updated_at();

create table task_assignments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references microtasks(id) on delete cascade,
  worker_id uuid not null references users(id) on delete cascade,
  status task_status not null default 'accepted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (task_id, worker_id)
);
create table task_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references task_assignments(id) on delete cascade,
  content text not null check (length(content) between 10 and 10000),
  attachments text[] not null default '{}',
  status submission_status not null default 'submitted',
  feedback text,
  created_at timestamptz not null default now()
);

-- Accept a task atomically, respecting capacity (row lock prevents double-accept).
create or replace function accept_microtask(p_task uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare t microtasks; a_id uuid;
begin
  if not is_active_user() then raise exception 'not allowed'; end if;
  if not (select is_adult_confirmed from users where id = auth.uid()) then
    raise exception 'Paid work requires confirming you are 18 or older';
  end if;
  select * into t from microtasks where id = p_task for update;
  if t.id is null or t.status not in ('published','accepted') then raise exception 'Task is not available'; end if;
  if t.client_id = auth.uid() then raise exception 'You cannot accept your own task'; end if;
  if t.deadline < now() then raise exception 'Task deadline has passed'; end if;
  if t.accepted_count >= t.capacity then raise exception 'Task is full'; end if;
  -- Anti-spam: at most 5 open assignments per worker.
  if (select count(*) from task_assignments where worker_id = auth.uid()
        and status in ('accepted','in_progress','submitted','revision_requested')) >= 5 then
    raise exception 'Finish your open tasks before accepting more';
  end if;
  insert into task_assignments(task_id, worker_id) values (p_task, auth.uid()) returning id into a_id;
  update microtasks set accepted_count = accepted_count + 1,
    status = case when accepted_count + 1 >= capacity then 'accepted' else status end
  where id = p_task;
  return a_id;
end $$;

-- ───────────────────────── Projects ─────────────────────────
create table projects (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete set null,
  application_id uuid unique references job_applications(id) on delete set null,
  client_id uuid not null references users(id),
  freelancer_id uuid not null references users(id),
  title text not null,
  description text,
  budget numeric(12,2) not null check (budget > 0),
  currency char(3) not null default 'USD',
  deadline date,
  status project_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (client_id <> freelancer_id)
);
create trigger projects_touch before update on projects for each row execute function touch_updated_at();
create table milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null check (amount > 0),
  due_date date,
  status milestone_status not null default 'pending',
  deliverable_note text,
  attachments text[] not null default '{}',
  sort int not null default 0
);
create table project_events (
  id bigserial primary key,
  project_id uuid not null references projects(id) on delete cascade,
  actor_id uuid references users(id),
  event text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Client hires an applicant: accept application, reject others, create project.
create or replace function hire_applicant(p_application uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare a job_applications; j jobs; pid uuid;
begin
  select * into a from job_applications where id = p_application for update;
  select * into j from jobs where id = a.job_id for update;
  if j.client_id <> auth.uid() then raise exception 'Only the job owner can hire'; end if;
  if a.status in ('withdrawn','rejected','accepted') then raise exception 'Application cannot be accepted'; end if;
  update job_applications set status = 'accepted' where id = a.id;
  update job_applications set status = 'rejected'
    where job_id = j.id and id <> a.id and status in ('pending','under_review','shortlisted');
  update jobs set status = 'filled' where id = j.id;
  insert into projects(job_id, application_id, client_id, freelancer_id, title, description, budget, currency, deadline)
  values (j.id, a.id, j.client_id, a.freelancer_id, j.title, j.description, a.proposed_amount, j.currency,
          current_date + a.delivery_days)
  returning id into pid;
  insert into project_events(project_id, actor_id, event) values (pid, auth.uid(), 'project_created');
  insert into notifications(user_id, kind, title, link)
    values (a.freelancer_id, 'application_status', 'You were hired: ' || j.title, '/dashboard/projects/' || pid);
  return pid;
end $$;

-- ───────────────────────── Orders ─────────────────────────
create table orders (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id),
  package_id uuid not null references service_packages(id),
  buyer_id uuid not null references users(id),
  seller_id uuid not null references users(id),
  requirements text,
  amount numeric(12,2) not null check (amount > 0),
  commission numeric(12,2) not null default 0,
  currency char(3) not null default 'USD',
  revisions_left int not null default 1,
  due_at timestamptz,
  status order_status not null default 'created',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);
create index orders_buyer_idx on orders(buyer_id, created_at desc);
create index orders_seller_idx on orders(seller_id, created_at desc);
create trigger orders_touch before update on orders for each row execute function touch_updated_at();
create table order_status_history (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  from_status order_status,
  to_status order_status not null,
  actor_id uuid references users(id),
  note text,
  created_at timestamptz not null default now()
);
create table order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  message text not null,
  attachments text[] not null default '{}',
  created_at timestamptz not null default now()
);
create or replace function log_order_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into order_status_history(order_id, from_status, to_status, actor_id)
    values (new.id, case when tg_op='UPDATE' then old.status end, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger orders_status_log after insert or update on orders for each row execute function log_order_status();

-- ───────────────────────── Messaging ─────────────────────────
create table conversations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete set null,
  order_id uuid references orders(id) on delete set null,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);
create table conversation_members (
  conversation_id uuid references conversations(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  last_read_at timestamptz not null default 'epoch',
  is_blocked boolean not null default false,
  primary key (conversation_id, user_id)
);
create index conversation_members_user_idx on conversation_members(user_id);
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null references users(id),
  body text check (length(body) <= 5000),
  attachments text[] not null default '{}',
  created_at timestamptz not null default now(),
  check (body is not null or cardinality(attachments) > 0)
);
create index messages_conv_idx on messages(conversation_id, created_at);
create or replace function is_member(p_conv uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from conversation_members where conversation_id = p_conv and user_id = auth.uid())
$$;
-- Open (or reuse) a 1:1 conversation.
create or replace function start_conversation(p_other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if p_other = auth.uid() then raise exception 'Cannot message yourself'; end if;
  select m1.conversation_id into cid from conversation_members m1
    join conversation_members m2 on m2.conversation_id = m1.conversation_id and m2.user_id = p_other
   where m1.user_id = auth.uid() limit 1;
  if cid is null then
    insert into conversations default values returning id into cid;
    insert into conversation_members(conversation_id, user_id) values (cid, auth.uid()), (cid, p_other);
  end if;
  return cid;
end $$;

-- ───────────────────────── Reviews ─────────────────────────
create table reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  author_id uuid not null references users(id),
  subject_id uuid not null references users(id),
  rating int not null check (rating between 1 and 5),
  body text check (length(body) <= 2000),
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (author_id <> subject_id),
  check ((order_id is not null) <> (project_id is not null)),
  unique (order_id, author_id),
  unique (project_id, author_id)
);
-- Only a participant of a COMPLETED order/project may review the other side.
create or replace function can_review(p_order uuid, p_project uuid, p_subject uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when p_order is not null then exists(select 1 from orders o where o.id = p_order and o.status = 'completed'
         and ((o.buyer_id = auth.uid() and o.seller_id = p_subject) or (o.seller_id = auth.uid() and o.buyer_id = p_subject)))
    else exists(select 1 from projects p where p.id = p_project and p.status = 'completed'
         and ((p.client_id = auth.uid() and p.freelancer_id = p_subject) or (p.freelancer_id = auth.uid() and p.client_id = p_subject)))
  end
$$;

-- ───────────────────────── Saved / notifications ─────────────────────────
create table saved_items (
  user_id uuid references users(id) on delete cascade,
  kind saved_kind not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications(user_id, created_at desc);
create table notification_preferences (
  user_id uuid primary key references users(id) on delete cascade,
  prefs jsonb not null default '{"messages":true,"applications":true,"orders":true,"payments":true,"reviews":true,"security":true}'
);

-- ───────────────────────── Money (double-entry ledger) ─────────────────────────
create table transactions (
  id uuid primary key default gen_random_uuid(),
  kind txn_kind not null,
  status txn_status not null default 'pending',
  amount numeric(12,2) not null check (amount > 0),
  currency char(3) not null default 'USD',
  order_id uuid references orders(id),
  project_id uuid references projects(id),
  payer_id uuid references users(id),
  payee_id uuid references users(id),
  provider text not null default 'sandbox',
  provider_ref text unique,           -- set from a verified provider webhook only
  created_at timestamptz not null default now()
);
create table ledger_entries (
  id bigserial primary key,
  transaction_id uuid not null references transactions(id),
  user_id uuid references users(id),  -- null for platform accounts
  account ledger_account not null,
  amount numeric(12,2) not null,      -- +credit / -debit; entries of one txn sum to 0
  created_at timestamptz not null default now()
);
create index ledger_user_idx on ledger_entries(user_id, account);
create or replace function check_ledger_balanced() returns trigger language plpgsql as $$
begin
  if (select coalesce(sum(amount),0) from ledger_entries where transaction_id = new.transaction_id) <> 0 then
    raise exception 'Ledger entries for transaction % do not balance', new.transaction_id;
  end if;
  return null;
end $$;
create constraint trigger ledger_balanced after insert on ledger_entries
  deferrable initially deferred for each row execute function check_ledger_balanced();
create view user_balances with (security_invoker = true) as
  select user_id,
    coalesce(sum(amount) filter (where account = 'freelancer_available'),0) as available,
    coalesce(sum(amount) filter (where account = 'freelancer_pending'),0)   as pending
  from ledger_entries where user_id is not null group by user_id;

create table payout_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  amount numeric(12,2) not null check (amount >= 10),
  method text not null,                 -- provider token / label, never raw card data
  status payout_status not null default 'requested',
  transaction_id uuid references transactions(id),
  created_at timestamptz not null default now()
);

-- ───────────────────────── Support, safety, admin ─────────────────────────
create table support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  subject text not null check (length(subject) between 5 and 150),
  category text not null,
  description text not null check (length(description) between 20 and 5000),
  attachments text[] not null default '{}',
  priority ticket_priority not null default 'normal',
  status ticket_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references users(id),
  target_kind text not null check (target_kind in ('user','job','service','task','message','review')),
  target_id uuid not null,
  reason text not null,
  details text,
  status report_status not null default 'open',
  created_at timestamptz not null default now(),
  unique (reporter_id, target_kind, target_id)
);
create table disputes (
  id uuid primary key default gen_random_uuid(),
  opened_by uuid not null references users(id),
  order_id uuid references orders(id),
  project_id uuid references projects(id),
  reason text not null,
  status dispute_status not null default 'open',
  resolution text,
  created_at timestamptz not null default now()
);
create table admin_audit_logs (
  id bigserial primary key,
  admin_id uuid not null references users(id),
  action text not null,
  target_kind text,
  target_id text,
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table rate_limits (
  user_id uuid references users(id) on delete cascade,
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (user_id, bucket, window_start)
);
-- Returns false when a user exceeds `max_hits` actions in the current hour.
create or replace function hit_rate_limit(p_bucket text, p_max int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := date_trunc('hour', now()); n int;
begin
  insert into rate_limits(user_id, bucket, window_start, hits) values (auth.uid(), p_bucket, w, 1)
  on conflict (user_id, bucket, window_start) do update set hits = rate_limits.hits + 1
  returning hits into n;
  return n <= p_max;
end $$;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table users enable row level security;
alter table profiles enable row level security;
alter table categories enable row level security;
alter table skills enable row level security;
alter table user_skills enable row level security;
alter table portfolios enable row level security;
alter table portfolio_items enable row level security;
alter table jobs enable row level security;
alter table job_applications enable row level security;
alter table services enable row level security;
alter table service_packages enable row level security;
alter table service_images enable row level security;
alter table microtasks enable row level security;
alter table task_assignments enable row level security;
alter table task_submissions enable row level security;
alter table projects enable row level security;
alter table milestones enable row level security;
alter table project_events enable row level security;
alter table orders enable row level security;
alter table order_status_history enable row level security;
alter table order_deliveries enable row level security;
alter table conversations enable row level security;
alter table conversation_members enable row level security;
alter table messages enable row level security;
alter table reviews enable row level security;
alter table saved_items enable row level security;
alter table notifications enable row level security;
alter table notification_preferences enable row level security;
alter table transactions enable row level security;
alter table ledger_entries enable row level security;
alter table payout_requests enable row level security;
alter table support_tickets enable row level security;
alter table reports enable row level security;
alter table disputes enable row level security;
alter table admin_audit_logs enable row level security;
alter table rate_limits enable row level security;

-- users: you see yourself; admins see all. Role/status are never client-writable.
create policy users_self on users for select using (id = auth.uid() or is_admin());

-- profiles
create policy profiles_read on profiles for select using (is_public or user_id = auth.uid() or is_admin());
create policy profiles_update on profiles for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- reference data
create policy categories_read on categories for select using (true);
create policy skills_read on skills for select using (true);
create policy user_skills_read on user_skills for select using (true);
create policy user_skills_write on user_skills for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- portfolio
create policy portfolios_read on portfolios for select using (true);
create policy portfolios_write on portfolios for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy pitems_read on portfolio_items for select using (true);
create policy pitems_write on portfolio_items for all
  using (exists(select 1 from portfolios p where p.id = portfolio_id and p.user_id = auth.uid()))
  with check (exists(select 1 from portfolios p where p.id = portfolio_id and p.user_id = auth.uid()));

-- jobs
create policy jobs_read on jobs for select using ((status <> 'draft' and not is_removed) or client_id = auth.uid() or is_admin());
create policy jobs_insert on jobs for insert with check (client_id = auth.uid() and is_active_user());
create policy jobs_update on jobs for update using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy jobs_delete on jobs for delete using (client_id = auth.uid() and applications_count = 0);

-- applications: freelancer sees own; job owner sees those for their jobs
create policy apps_read on job_applications for select using (
  freelancer_id = auth.uid() or is_admin() or exists(select 1 from jobs j where j.id = job_id and j.client_id = auth.uid()));
create policy apps_insert on job_applications for insert with check (
  freelancer_id = auth.uid() and is_active_user() and status = 'pending'
  and exists(select 1 from jobs j where j.id = job_id and j.status = 'open' and j.client_id <> auth.uid()));
-- status changes go through set_application_status()

-- services
create policy services_read on services for select using (status = 'active' or seller_id = auth.uid() or is_admin());
create policy services_insert on services for insert with check (seller_id = auth.uid() and is_active_user());
create policy services_update on services for update using (seller_id = auth.uid()) with check (seller_id = auth.uid() and status <> 'removed');
create policy spk_read on service_packages for select using (true);
create policy spk_write on service_packages for all
  using (exists(select 1 from services s where s.id = service_id and s.seller_id = auth.uid()))
  with check (exists(select 1 from services s where s.id = service_id and s.seller_id = auth.uid()));
create policy simg_read on service_images for select using (true);
create policy simg_write on service_images for all
  using (exists(select 1 from services s where s.id = service_id and s.seller_id = auth.uid()))
  with check (exists(select 1 from services s where s.id = service_id and s.seller_id = auth.uid()));

-- microtasks
create policy tasks_read on microtasks for select using (status <> 'draft' or client_id = auth.uid() or is_admin());
create policy tasks_insert on microtasks for insert with check (client_id = auth.uid() and is_active_user() and accepted_count = 0);
create policy tasks_update on microtasks for update using (client_id = auth.uid() and accepted_count = 0) with check (client_id = auth.uid());
create policy assign_read on task_assignments for select using (
  worker_id = auth.uid() or is_admin() or exists(select 1 from microtasks t where t.id = task_id and t.client_id = auth.uid()));
create policy subs_read on task_submissions for select using (exists(
  select 1 from task_assignments a join microtasks t on t.id = a.task_id
   where a.id = assignment_id and (a.worker_id = auth.uid() or t.client_id = auth.uid() or is_admin())));
create policy subs_insert on task_submissions for insert with check (exists(
  select 1 from task_assignments a where a.id = assignment_id and a.worker_id = auth.uid()
     and a.status in ('accepted','in_progress','revision_requested')));

-- projects & milestones: participants only
create policy projects_read on projects for select using (client_id = auth.uid() or freelancer_id = auth.uid() or is_admin());
create policy milestones_read on milestones for select using (exists(
  select 1 from projects p where p.id = project_id and (p.client_id = auth.uid() or p.freelancer_id = auth.uid() or is_admin())));
create policy milestones_client_write on milestones for insert with check (exists(
  select 1 from projects p where p.id = project_id and p.client_id = auth.uid()));
create policy pevents_read on project_events for select using (exists(
  select 1 from projects p where p.id = project_id and (p.client_id = auth.uid() or p.freelancer_id = auth.uid() or is_admin())));

-- orders: participants only, created via place_order()
create policy orders_read on orders for select using (buyer_id = auth.uid() or seller_id = auth.uid() or is_admin());
create policy ohist_read on order_status_history for select using (exists(
  select 1 from orders o where o.id = order_id and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or is_admin())));
create policy odel_read on order_deliveries for select using (exists(
  select 1 from orders o where o.id = order_id and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or is_admin())));

-- messaging: members only
create policy conv_read on conversations for select using (is_member(id) or is_admin());
create policy cmem_read on conversation_members for select using (is_member(conversation_id));
create policy cmem_update_self on conversation_members for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy msg_read on messages for select using (is_member(conversation_id));
create policy msg_insert on messages for insert with check (
  sender_id = auth.uid() and is_member(conversation_id) and is_active_user()
  and not exists(select 1 from conversation_members m where m.conversation_id = messages.conversation_id and m.is_blocked));

-- reviews
create policy reviews_read on reviews for select using (not is_hidden or author_id = auth.uid() or is_admin());
create policy reviews_insert on reviews for insert with check (
  author_id = auth.uid() and can_review(order_id, project_id, subject_id));

-- saved, notifications
create policy saved_all on saved_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_read on notifications for select using (user_id = auth.uid());
create policy notif_update on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy nprefs_all on notification_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- money: read-only to participants; writes only by server (service role / webhook)
create policy txn_read on transactions for select using (payer_id = auth.uid() or payee_id = auth.uid() or is_admin());
create policy ledger_read on ledger_entries for select using (user_id = auth.uid() or is_admin());
create policy payout_read on payout_requests for select using (user_id = auth.uid() or is_admin());

-- support & safety
create policy tickets_read on support_tickets for select using (user_id = auth.uid() or is_admin());
create policy tickets_insert on support_tickets for insert with check (user_id = auth.uid());
create policy reports_insert on reports for insert with check (reporter_id = auth.uid());
create policy reports_read on reports for select using (reporter_id = auth.uid() or is_admin());
create policy disputes_read on disputes for select using (opened_by = auth.uid() or is_admin() or exists(
  select 1 from orders o where o.id = order_id and (o.buyer_id = auth.uid() or o.seller_id = auth.uid())) or exists(
  select 1 from projects p where p.id = project_id and (p.client_id = auth.uid() or p.freelancer_id = auth.uid())));
create policy disputes_insert on disputes for insert with check (opened_by = auth.uid());
create policy audit_read on admin_audit_logs for select using (is_admin());

-- Column-level write limits: counters, ratings, moderation flags and money fields are server-only.
revoke update on profiles, jobs, services, microtasks, notifications, conversation_members from authenticated, anon;
grant update (full_name, headline, about, avatar_url, cover_url, country, city, languages, preferred_language, active_mode,
              hourly_rate, availability, experience, education, certifications, is_public, onboarding_step) on profiles to authenticated;
grant update (title, description, category_id, skills, pay_type, budget_min, budget_max, deadline, experience, duration,
              is_remote, location, attachments, status) on jobs to authenticated;
grant update (title, description, category_id, skills, cover_url, faq, status) on services to authenticated;
grant update (title, requirements, category_id, payment, deadline, capacity, status) on microtasks to authenticated;
grant update (read_at) on notifications to authenticated;
grant update (last_read_at, is_blocked) on conversation_members to authenticated;

-- ───────────────────────── Server-enforced actions ─────────────────────────
create or replace function set_application_status(p_app uuid, p_status application_status) returns void
language plpgsql security definer set search_path = public as $$
declare a job_applications; owner uuid;
begin
  select * into a from job_applications where id = p_app for update;
  select client_id into owner from jobs where id = a.job_id;
  if p_status = 'withdrawn' then
    if a.freelancer_id <> auth.uid() or a.status in ('accepted','rejected') then raise exception 'not allowed'; end if;
  elsif p_status in ('under_review','shortlisted','rejected') then
    if owner <> auth.uid() then raise exception 'not allowed'; end if;
  else raise exception 'Use hire_applicant to accept'; end if;
  update job_applications set status = p_status where id = p_app;
  insert into notifications(user_id, kind, title, link)
  values (case when p_status = 'withdrawn' then owner else a.freelancer_id end,
          'application_status', 'Application ' || replace(p_status::text,'_',' '), '/dashboard/applications');
end $$;

create or replace function on_application_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare j jobs;
begin
  if not hit_rate_limit('apply', 30) then raise exception 'Too many applications this hour'; end if;
  update jobs set applications_count = applications_count + 1 where id = new.job_id returning * into j;
  insert into notifications(user_id, kind, title, link)
    values (j.client_id, 'new_application', 'New application for ' || j.title, '/dashboard/jobs/' || j.id);
  return new;
end $$;
create trigger job_applications_after_insert after insert on job_applications
  for each row execute function on_application_insert();

create or replace function on_job_insert() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not hit_rate_limit('post_job', 10) then raise exception 'Too many jobs posted this hour'; end if;
  return new;
end $$;
create trigger jobs_before_insert before insert on jobs for each row execute function on_job_insert();

create or replace function admin_set_user_status(p_user uuid, p_status account_status, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists(select 1 from users where id = auth.uid() and role = 'admin' and status = 'active') then
    raise exception 'admin only';
  end if;
  update users set status = p_status where id = p_user;
  insert into admin_audit_logs(admin_id, action, target_kind, target_id, data)
  values (auth.uid(), 'set_user_status', 'user', p_user::text, jsonb_build_object('status', p_status, 'reason', p_reason));
end $$;

-- Realtime for chat & notifications
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table notifications;

-- ───────────────────────── Storage buckets ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('avatars','avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('portfolio','portfolio', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('attachments','attachments', false, 20971520, array['image/jpeg','image/png','image/webp','application/pdf','application/zip','text/plain'])
on conflict (id) do nothing;
create policy "own folder upload" on storage.objects for insert to authenticated
  with check (bucket_id in ('avatars','portfolio','attachments') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "public read" on storage.objects for select using (bucket_id in ('avatars','portfolio'));
create policy "own attachments read" on storage.objects for select to authenticated
  using (bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text);
-- Reference data (safe for production)
insert into categories (slug,name_en,name_uz,name_ru,icon,sort) values
 ('web-development','Web Development','Veb-dasturlash','Веб-разработка','globe',1),
 ('programming','Programming','Dasturlash','Программирование','code',2),
 ('cybersecurity','Cybersecurity','Kiberxavfsizlik','Кибербезопасность','shield',3),
 ('ui-ux-design','UI/UX Design','UI/UX dizayn','UI/UX дизайн','layout',4),
 ('graphic-design','Graphic Design','Grafik dizayn','Графический дизайн','pen-tool',5),
 ('video-editing','Video Editing','Video montaj','Видеомонтаж','clapperboard',6),
 ('translation','Translation','Tarjima','Перевод','languages',7),
 ('writing','Writing','Matn yozish','Копирайтинг','pen-line',8),
 ('digital-marketing','Digital Marketing','Raqamli marketing','Digital-маркетинг','megaphone',9),
 ('seo','SEO','SEO','SEO','search',10),
 ('ai-automation','AI & Automation','AI va avtomatlashtirish','AI и автоматизация','sparkles',11),
 ('data-analysis','Data Analysis','Ma''lumotlar tahlili','Анализ данных','bar-chart-3',12),
 ('education','Education','Ta''lim','Обучение','graduation-cap',13),
 ('business','Business','Biznes','Бизнес','briefcase',14),
 ('virtual-assistance','Virtual Assistance','Virtual yordamchi','Виртуальный ассистент','headset',15),
 ('other','Other Skills','Boshqa ko''nikmalar','Другие навыки','plus',16)
on conflict (slug) do nothing;

insert into skills (name, category_id)
select s, c.id from (values
 ('React','web-development'),('Next.js','web-development'),('Node.js','web-development'),('WordPress','web-development'),
 ('Python','programming'),('TypeScript','programming'),('Go','programming'),
 ('Penetration Testing','cybersecurity'),('Network Security','cybersecurity'),
 ('Figma','ui-ux-design'),('Prototyping','ui-ux-design'),('Branding','graphic-design'),('Illustrator','graphic-design'),
 ('Premiere Pro','video-editing'),('After Effects','video-editing'),
 ('English–Uzbek','translation'),('Russian–English','translation'),
 ('Copywriting','writing'),('Technical Writing','writing'),
 ('Meta Ads','digital-marketing'),('SMM','digital-marketing'),('Technical SEO','seo'),
 ('LLM Integration','ai-automation'),('Telegram Bots','ai-automation'),('n8n','ai-automation'),
 ('SQL','data-analysis'),('Power BI','data-analysis')
) v(s, slug) join categories c on c.slug = v.slug
on conflict (name) do nothing;

-- To make yourself an admin after registering:
-- update users set role = 'admin' where email = 'you@example.com';
