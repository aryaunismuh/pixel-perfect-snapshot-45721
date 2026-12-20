create table public.print_services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  unit text not null default 'lembar',
  unit_price integer not null default 0,
  icon_key text not null default 'file-text',
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index print_services_active_order_idx on public.print_services (is_active, display_order);

alter table public.print_services enable row level security;
grant select on public.print_services to anon, authenticated;
create policy "Anyone can view active print services"
  on public.print_services for select to anon, authenticated
  using (is_active = true);

insert into public.print_services (slug, name, description, unit, unit_price, icon_key, display_order) values
  ('photocopy', 'Fotokopi', 'Salinan dokumen yang rapi dengan hasil tajam.', 'lembar', 500, 'copy', 1),
  ('black-white-print', 'Print Hitam Putih', 'Cetakan hitam putih yang jelas untuk tugas dan dokumen.', 'lembar', 700, 'printer', 2),
  ('color-print', 'Print Warna', 'Warna hidup untuk presentasi, poster, dan materi visual.', 'lembar', 2000, 'palette', 3),
  ('paper-binding', 'Jilid Makalah', 'Dokumen tersusun rapi dengan pilihan jilid praktis.', 'buku', 8000, 'book-open', 4),
  ('laminating', 'Laminating', 'Lindungi kartu dan dokumen pilihan agar lebih awet.', 'lembar', 3000, 'layers', 5),
  ('poster-print', 'Cetak Poster', 'Cetak poster berukuran besar untuk kebutuhan promosi.', 'lembar', 20000, 'image', 6);