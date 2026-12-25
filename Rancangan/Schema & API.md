\# Database Schema & Sync Logic (Supabase)

\## 1. TypeScript Data Structure (\`src/types/inventory.ts\`)

\`\`\`ts

export interface ColorVariant {

id: string; // unique id (e.g., crypto.randomUUID()) color: string; // e.g., "Hitam", "Cokelat"

stock: number; // integer >= 0

}

export interface Product { id: string;

name: string; image_url: string | null;

variants: ColorVariant\[\]; // Stored as JSONB in PostgreSQL created_at: string;

updated_at: string;

}

\`\`\`

\## 2. PostgreSQL Table & Policies (Run in Supabase SQL Editor)

\`\`\`sql

create table products (

id uuid default gen_random_uuid() primary key, name text not null default 'Tas Baru',

image_url text,

variants jsonb not null default '\[\]'::jsonb,

created_at timestamp with time zone default timezone('utc'::text, now()) not null, updated_at timestamp with time zone default timezone('utc'::text, now()) not null

);

\-- Enable Realtime so all users see stock changes immediately alter publication supabase_realtime add table products;

\-- Enable Row Level Security (RLS) with open policy for shared workspace access alter table products enable row level security;

create policy "Allow public read/write access" on products for all

using (true)

with check (true);

\`\`\`

\## 3. Storage Bucket & Policies

- Create a \*\*Public\*\* bucket named \`product-images\` in Supabase Storage.
- Run this SQL policy so images can be uploaded and viewed smoothly:

\`\`\`sql

create policy "Public Access for Product Images"

on storage.objects for all

using (bucket_id = 'product-images')

with check (bucket_id = 'product-images');

\`\`\`

\## 4. Environment Variables (\`.env.local\` & Netlify Dashboard)

- \`NEXT_PUBLIC_SUPABASE_URL\`
- \`NEXT_PUBLIC_SUPABASE_ANON_KEY\`
- \`APP_ACCESS_PIN\` (e.g., \`123456\` — validated via \`/api/verify-pin\`)

\## 5. Data Operations

- \*\*Total Stock Calculation:\*\* Computed dynamically on the client (\`variants.reduce((sum, v)

\=> sum + v.stock, 0)\`) and displayed at the bottom-right corner of each \`ProductCard\`.

- \*\*Fetch & Subscribe:\*\* Load all products ordered by \`created_at asc\`. Subscribe to Supabase Realtime (\`postgres_changes\`) so changes to any color variant's stock immediately reflect across all connected devices.
- \*\*Auto-Save:\*\* Debounced auto-save (500ms) when typing product names or typing variant stock numbers directly; immediate save when clicking \`+\`/\`-\`, adding/removing a color variant, or uploading a photo.