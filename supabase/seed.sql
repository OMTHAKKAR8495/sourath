-- Seed Restaurant Tables (Table 01 to Table 06)
insert into public.restaurant_tables (table_number, display_name, capacity, zone, is_active) values
  ('01', 'Table 01', 4, 'Indoor AC Hall', true),
  ('02', 'Table 02', 4, 'Indoor AC Hall', true),
  ('03', 'Table 03', 6, 'Indoor AC Hall', true),
  ('04', 'Table 04', 4, 'Outdoor Evening Patio', true),
  ('05', 'Table 05', 6, 'Outdoor Evening Patio', true),
  ('06', 'Table 06', 8, 'Family Booth', true)
on conflict (table_number) do nothing;

-- Seed Menu Categories
insert into public.menu_categories (name, slug, sort_order, is_active) values
  ('Kathiyawadi', 'kathiyawadi', 1, true),
  ('Punjabi', 'punjabi', 2, true),
  ('Indo-Chinese', 'indo-chinese', 3, true),
  ('Beverages & Desserts', 'beverages-desserts', 4, true)
on conflict (slug) do nothing;
