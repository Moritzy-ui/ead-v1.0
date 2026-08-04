insert into public.recipes (
  id, name, category, cuisine, description, instructions, image_url, tags,
  prep_minutes, cook_minutes, servings, difficulty, is_published
) values
(
  '10000000-0000-4000-8000-000000000001', 'Caramel Flan', 'Dessert', 'Uruguayan',
  'Silky baked custard with a deep amber caramel.',
  E'Melt the sugar until amber and pour it into a baking dish.\nWhisk eggs, milk and vanilla without adding too much air.\nBake in a water bath until the centre still has a gentle wobble. Chill before serving.',
  '/recipes/flan.jpg', array['dessert', 'make-ahead'], 20, 50, 6, 'medium', true
),
(
  '10000000-0000-4000-8000-000000000002', 'Fire-roasted Ezme', 'Vegetarian', 'Turkish',
  'Bright, spicy tomato and pepper mezze with fresh herbs.',
  E'Finely chop the vegetables and herbs.\nMix with pomegranate molasses, olive oil and spices.\nRest for 15 minutes, then serve with warm flatbread.',
  '/recipes/ezme.jpg', array['vegetarian', 'mezze'], 20, 0, 4, 'easy', true
),
(
  '10000000-0000-4000-8000-000000000003', 'Golden Chicken Kabsa', 'Chicken', 'Saudi Arabian',
  'Fragrant spiced rice with tender chicken and toasted nuts.',
  E'Brown the chicken with onion and kabsa spices.\nAdd tomato, stock and rice, then cook gently until the rice is tender.\nRest for 10 minutes and finish with toasted almonds.',
  '/recipes/kabsa.jpg', array['family', 'rice'], 25, 55, 6, 'medium', true
),
(
  '10000000-0000-4000-8000-000000000004', 'Peanut Beef Satay', 'Beef', 'Southeast Asian',
  'Charred beef skewers with a creamy lime-peanut sauce.',
  E'Slice and marinate the beef with soy, lime and garlic.\nThread onto skewers and grill over high heat.\nSimmer the sauce ingredients and serve alongside the skewers.',
  '/recipes/satay.jpg', array['grill', 'high-protein'], 30, 15, 4, 'medium', true
),
(
  '10000000-0000-4000-8000-000000000005', 'Argentinian Asado', 'Beef', 'Argentinian',
  'Slow-grilled beef served with punchy chimichurri.',
  E'Season the beef generously and bring it to room temperature.\nGrill slowly over glowing coals, turning only when a crust forms.\nRest before slicing and serve with chimichurri.',
  '/recipes/asado.jpg', array['grill', 'weekend'], 20, 90, 6, 'hard', true
),
(
  '10000000-0000-4000-8000-000000000006', 'Salmon Sushi Set', 'Seafood', 'Japanese',
  'A clean, modern sushi set with seasoned rice and salmon.',
  E'Rinse and cook the sushi rice, then season it while warm.\nSlice the salmon with a very sharp knife.\nShape the rice with damp hands and assemble immediately before serving.',
  '/recipes/sushi.jpg', array['seafood', 'fresh'], 45, 20, 4, 'hard', true
);

insert into public.recipe_ingredients (recipe_id, name, measure, sort_order) values
('10000000-0000-4000-8000-000000000001', 'Sugar', '150 g', 0),
('10000000-0000-4000-8000-000000000001', 'Milk', '500 ml', 1),
('10000000-0000-4000-8000-000000000001', 'Eggs', '4', 2),
('10000000-0000-4000-8000-000000000001', 'Vanilla', '1 tsp', 3),
('10000000-0000-4000-8000-000000000002', 'Tomato', '4', 0),
('10000000-0000-4000-8000-000000000002', 'Red pepper', '2', 1),
('10000000-0000-4000-8000-000000000002', 'Parsley', '1 bunch', 2),
('10000000-0000-4000-8000-000000000002', 'Pomegranate molasses', '1 tbsp', 3),
('10000000-0000-4000-8000-000000000003', 'Chicken', '1 kg', 0),
('10000000-0000-4000-8000-000000000003', 'Basmati rice', '400 g', 1),
('10000000-0000-4000-8000-000000000003', 'Onion', '1', 2),
('10000000-0000-4000-8000-000000000003', 'Tomato', '2', 3),
('10000000-0000-4000-8000-000000000004', 'Beef', '600 g', 0),
('10000000-0000-4000-8000-000000000004', 'Peanut butter', '120 g', 1),
('10000000-0000-4000-8000-000000000004', 'Soy sauce', '3 tbsp', 2),
('10000000-0000-4000-8000-000000000004', 'Lime', '2', 3),
('10000000-0000-4000-8000-000000000005', 'Beef ribs', '1.5 kg', 0),
('10000000-0000-4000-8000-000000000005', 'Parsley', '1 bunch', 1),
('10000000-0000-4000-8000-000000000005', 'Garlic', '4 cloves', 2),
('10000000-0000-4000-8000-000000000006', 'Sushi rice', '350 g', 0),
('10000000-0000-4000-8000-000000000006', 'Salmon', '400 g', 1),
('10000000-0000-4000-8000-000000000006', 'Rice vinegar', '60 ml', 2),
('10000000-0000-4000-8000-000000000006', 'Nori', '4 sheets', 3);
