-- 04: menu data (6 categories, 14 foods), matching the app's sample menu

-- A temporary stand-in for photos, until every food has one.
alter table public.food_items
  add column if not exists emoji text check (emoji is null or char_length(emoji) <= 8);

insert into public.categories (name) values
  ('Breakfast'), ('Lunch'), ('Snacks'), ('Beverages'), ('Fast Food'), ('Combos');

insert into public.food_items
  (category_id, name, description, price, emoji, is_available, is_popular)
select c.id, v.name, v.description, v.price, v.emoji, v.is_available, v.is_popular
from (values
  ('Breakfast', 'Masala Dosa', 'Crispy dosa served with chutney and sambar', 50, '🫓', true, true),
  ('Breakfast', 'Idli Sambar', 'Three steamed idlis with sambar and coconut chutney', 40, '🍚', true, false),
  ('Breakfast', 'Poha', 'Light flattened rice with peanuts and a squeeze of lemon', 30, '🍛', true, false),
  ('Lunch', 'Veg Thali', 'Roti, rice, dal, two sabzis, salad and a sweet', 90, '🍱', true, true),
  ('Lunch', 'Paneer Butter Masala Meal', 'Creamy paneer curry with two rotis and jeera rice', 110, '🍲', true, false),
  ('Lunch', 'Veg Biryani', 'Fragrant basmati rice cooked with vegetables, served with raita', 100, '🍛', false, true),
  ('Snacks', 'Samosa', 'Crispy potato-filled samosa with mint chutney', 15, '🥟', true, true),
  ('Snacks', 'Vada Pav', 'Spicy potato fritter in a soft pav with garlic chutney', 25, '🥪', true, false),
  ('Beverages', 'Masala Chai', 'Hot tea brewed with ginger and cardamom', 15, '☕', true, true),
  ('Beverages', 'Cold Coffee', 'Chilled coffee blended with milk and ice', 50, '🧋', true, false),
  ('Fast Food', 'Veg Burger', 'Crispy veg patty with lettuce, onion and house sauce', 60, '🍔', true, false),
  ('Fast Food', 'Grilled Sandwich', 'Toasted sandwich with vegetables and melted cheese', 45, '🥪', true, false),
  ('Combos', 'Lunch Combo', 'Veg Thali with a cold drink, a good value pick', 120, '🍽️', true, false),
  ('Combos', 'Snack Combo', 'Two samosas with a hot masala chai', 40, '🥟', true, false)
) as v(category, name, description, price, emoji, is_available, is_popular)
join public.categories c on c.name = v.category;