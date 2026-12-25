create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Tas Baru',
  image_url text,
  variants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.products enable row level security;

create policy "Allow public read/write access"
on public.products for all
using (true)
with check (true);

alter publication supabase_realtime add table public.products;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

create policy "Public Access for Product Images"
on storage.objects for all
using (bucket_id = 'product-images')
with check (bucket_id = 'product-images');
