-- CalCal-authored Vietnamese recipes. Nutrition is computed at read time from
-- each ingredient's cited per-100 g values; see recipe_ingredients.source_code.

INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (1, 'pho-bo', 'Phở bò', 'Beef pho', 'main', 2, 'Nướng gừng và hành củ cho thơm, cho vào nồi nước cùng xương bò và đun liu riu 2 giờ.
Trần bánh phở trong nước sôi, xếp ra bát.
Thái thịt bò mỏng, xếp lên bánh phở cùng hành lá.
Nêm nước dùng với nước mắm và muối, chan nóng vào bát.', 'Char ginger and onion, then simmer with beef bones in water for 2 hours.
Blanch the rice noodles and divide between bowls.
Slice the beef thinly and arrange on the noodles with scallion.
Season the broth with fish sauce and salt, then ladle it hot over the bowl.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Bánh phở', 'Rice noodles', 300, 146, 3.2, 31.2, 0.9, 'NIN-2017-1013');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Thịt bò nạc', 'Lean beef', 200, 122, 21.75, 0, 3.85, 'NIN-2017-7094');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Hành lá', 'Scallion', 20, 26, 1.3, 5.2, 0, 'NIN-2017-4038');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Gừng', 'Ginger', 10, 41, 0.4, 8.59, 0.51, 'NIN-2017-13003');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Nước mắm', 'Fish sauce', 15, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (1, 'Muối', 'Salt', 3, 1, 0, 0, 0, 'NIN-2017-13005');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (2, 'bun-cha', 'Bún chả', 'Grilled pork with vermicelli', 'main', 2, 'Ướp thịt heo băm với hành củ, nước mắm và đường trong 20 phút.
Nặn thịt thành viên, nướng hoặc áp chảo với dầu ăn.
Pha nước mắm với đường và nước ấm.
Xếp bún, chả, rau thơm ra bát và chan nước mắm.', 'Marinate the pork with onion, fish sauce and sugar for 20 minutes.
Shape into patties and grill or pan-fry with oil.
Mix fish sauce with sugar and warm water.
Arrange noodles, patties and herbs in a bowl and spoon over the sauce.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Bún tươi', 'Rice vermicelli', 300, 116, 1.7, 25.3, 0.9, 'NIN-2017-1020');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Thịt heo nạc', 'Lean pork', 200, 139, 19, 0, 7, 'NIN-2017-7017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Hành củ', 'Onion', 20, 29, 1.3, 5.22, 0.28, 'NIN-2017-4037');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Nước mắm', 'Fish sauce', 20, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Đường', 'Sugar', 10, 397, 0, 99.3, 0, 'NIN-2017-12014');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Rau thơm', 'Mint leaves', 30, 30, 2, 5.4, 0, 'NIN-2017-4094');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (2, 'Dầu ăn', 'Vegetable oil', 5, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (3, 'com-tam-suon', 'Cơm tấm sườn', 'Broken rice with pork chop', 'main', 2, 'Ướp thịt heo với nước mắm và đường, áp chảo với dầu ăn đến khi chín vàng.
Chiên trứng gà.
Xới cơm trắng ra đĩa, xếp sườn và trứng lên trên.
Rưới nước mắm còn lại lên cơm.', 'Marinate the pork with fish sauce and sugar, then pan-fry in oil until golden.
Fry the egg.
Spoon rice onto plates and top with the pork and egg.
Drizzle the remaining sauce over the rice.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Cơm trắng', 'Cooked white rice', 300, 130, 2.69, 28.2, 0.28, 'USDA-SR-168878');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Thịt heo nạc', 'Lean pork', 200, 139, 19, 0, 7, 'NIN-2017-7017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Trứng gà', 'Chicken egg', 50, 150, 12.96, 1.25, 10.33, 'NIN-2017-9001');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Dầu ăn', 'Vegetable oil', 10, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Nước mắm', 'Fish sauce', 15, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (3, 'Đường', 'Sugar', 5, 397, 0, 99.3, 0, 'NIN-2017-12014');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (4, 'canh-chua-ca', 'Canh chua cá', 'Sweet-and-sour fish soup', 'main', 3, 'Rửa cá basa, cắt khúc.
Đun nước với me, cà chua và nước mắm.
Cho cá vào nấu chín, thêm giá đỗ.
Nêm lại, rắc rau thơm và tắt bếp.', 'Rinse the basa and cut into chunks.
Simmer water with tamarind, tomato and fish sauce.
Add the fish and cook through, then add the bean sprouts.
Season again and finish with herbs off the heat.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Cá basa', 'Basa fish', 300, 119, 15.2, 0, 5.94, 'NIN-2017-8092');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Cà chua', 'Tomato', 100, 24, 0.6, 4.77, 0.23, 'NIN-2017-4005');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Giá đỗ', 'Bean sprouts', 100, 52, 5.5, 7.17, 0.13, 'NIN-2017-4036');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Me', 'Tamarind', 20, 35, 1.9, 6.8, 0, 'NIN-2017-4065');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Nước mắm', 'Fish sauce', 15, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Dầu ăn', 'Vegetable oil', 5, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (4, 'Rau thơm', 'Mint leaves', 10, 30, 2, 5.4, 0, 'NIN-2017-4094');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (5, 'chao-ga', 'Cháo gà', 'Chicken congee', 'breakfast', 2, 'Vo gạo, đun với nước và gừng đến khi gạo nở mềm.
Luộc ức gà, xé nhỏ.
Cho gà vào cháo, nêm nước mắm.
Rắc hành lá trước khi ăn.', 'Rinse the rice and simmer with water and ginger until soft.
Poach the chicken breast and shred it.
Stir the chicken into the congee and season with fish sauce.
Finish with scallion before serving.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (5, 'Gạo tẻ', 'White rice', 100, 346, 7.9, 76.3, 1, 'NIN-2017-1004');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (5, 'Ức gà', 'Chicken breast', 150, 134, 22.86, 0, 4.68, 'NIN-2017-7089');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (5, 'Hành lá', 'Scallion', 10, 26, 1.3, 5.2, 0, 'NIN-2017-4038');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (5, 'Nước mắm', 'Fish sauce', 10, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (5, 'Gừng', 'Ginger', 5, 41, 0.4, 8.59, 0.51, 'NIN-2017-13003');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (6, 'bun-bo-hue', 'Bún bò Huế', 'Hue beef noodle soup', 'main', 3, 'Đun nước dùng với hành củ và sả (nếu có) trong 1 giờ.
Nêm nước mắm và dầu ăn.
Trần bún, xếp thịt bò và ớt lên trên.
Chan nước dùng nóng vào bát.', 'Simmer the broth with onion for 1 hour.
Season with fish sauce and oil.
Blanch the noodles, then top with beef and chilli.
Ladle the hot broth over the bowl.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Bún tươi', 'Rice vermicelli', 400, 116, 1.7, 25.3, 0.9, 'NIN-2017-1020');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Thịt bò nạc', 'Lean beef', 250, 122, 21.75, 0, 3.85, 'NIN-2017-7094');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Nước mắm', 'Fish sauce', 20, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Dầu ăn', 'Vegetable oil', 10, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Hành củ', 'Onion', 20, 29, 1.3, 5.22, 0.28, 'NIN-2017-4037');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (6, 'Ớt', 'Chilli', 10, 31, 0.99, 6.04, 0.3, 'NIN-2017-4061');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (7, 'banh-mi-trung', 'Bánh mì trứng', 'Egg baguette', 'breakfast', 1, 'Rán trứng với dầu ăn.
Nêm nước mắm.
Kẹp trứng và dưa leo vào bánh mì.', 'Fry the eggs in oil.
Season with fish sauce.
Fill the bread with the eggs and cucumber.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (7, 'Bánh mì', 'White bread', 100, 384, 7.89, 52.63, 15.79, 'NIN-2017-1032');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (7, 'Trứng gà', 'Chicken egg', 100, 150, 12.96, 1.25, 10.33, 'NIN-2017-9001');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (7, 'Dầu ăn', 'Vegetable oil', 5, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (7, 'Dưa leo', 'Cucumber', 30, 18, 0.8, 3.61, 0.09, 'NIN-2017-4027');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (7, 'Nước mắm', 'Fish sauce', 5, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (8, 'goi-cuon', 'Gỏi cuốn tôm thịt', 'Shrimp and pork spring rolls', 'snack', 2, 'Luộc tôm và thịt heo, thái mỏng.
Nhúng bánh đa qua nước ấm cho mềm.
Cuộn bún, rau muống, tôm và thịt trong bánh đa.
Chấm với nước mắm.', 'Boil the shrimp and pork, then slice thinly.
Dip the rice sheets in warm water until soft.
Roll the noodles, water spinach, shrimp and pork in the sheets.
Serve with fish sauce.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Bánh đa', 'Rice sheets', 100, 347, 5.28, 81.41, 0, 'NIN-2017-1041');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Tôm', 'Shrimp', 100, 82, 17.6, 0.9, 0.9, 'NIN-2017-8051');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Thịt heo nạc', 'Lean pork', 100, 139, 19, 0, 7, 'NIN-2017-7017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Rau muống', 'Water spinach', 50, 28, 3.2, 3.26, 0.24, 'NIN-2017-4083');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Bún tươi', 'Rice vermicelli', 100, 116, 1.7, 25.3, 0.9, 'NIN-2017-1020');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (8, 'Nước mắm', 'Fish sauce', 15, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (9, 'canh-rau-muong', 'Canh rau muống', 'Water spinach soup', 'main', 2, 'Phi tỏi với dầu ăn.
Cho nước vào đun sôi, thêm rau muống và tôm.
Nêm nước mắm, nấu đến khi rau chín tới.', 'Fry the garlic in oil.
Add water, bring to a boil, then add the water spinach and shrimp.
Season with fish sauce and cook until the greens are just tender.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (9, 'Rau muống', 'Water spinach', 300, 28, 3.2, 3.26, 0.24, 'NIN-2017-4083');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (9, 'Tôm', 'Shrimp', 50, 82, 17.6, 0.9, 0.9, 'NIN-2017-8051');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (9, 'Nước mắm', 'Fish sauce', 10, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (9, 'Dầu ăn', 'Vegetable oil', 5, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (9, 'Tỏi', 'Garlic', 5, 126, 6, 24.65, 0.35, 'NIN-2017-4103');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (10, 'sinh-to-chuoi', 'Sinh tố chuối', 'Banana smoothie', 'snack', 1, 'Cho chuối và sữa tươi vào máy xay.
Xay nhuyễn với đá.', 'Add banana and milk to a blender.
Blend smooth with ice.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (10, 'Chuối', 'Banana', 120, 100, 1.5, 23, 0.2, 'NIN-2017-5007');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (10, 'Sữa tươi', 'Whole milk', 200, 74, 3.9, 4.8, 4.4, 'NIN-2017-10001');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (11, 'che-dau-xanh', 'Chè đậu xanh', 'Mung bean sweet soup', 'snack', 3, 'Hòa bột đậu xanh với nước lạnh.
Đun sôi, thêm đường và khuấy đều.
Nấu đến khi hỗn hợp sánh lại, thêm sữa tươi.', 'Whisk the mung bean flour with cold water.
Bring to a boil, add sugar and stir well.
Simmer until thickened, then stir in the milk.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (11, 'Bột đậu xanh', 'Mung bean flour', 100, 363, 24.6, 60.4, 2.5, 'NIN-2017-3023');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (11, 'Đường', 'Sugar', 40, 397, 0, 99.3, 0, 'NIN-2017-12014');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (11, 'Sữa tươi', 'Whole milk', 100, 74, 3.9, 4.8, 4.4, 'NIN-2017-10001');
INSERT INTO recipes (id, slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url) VALUES (12, 'trung-chien-ca-chua', 'Trứng chiên cà chua', 'Tomato egg scramble', 'breakfast', 2, 'Đánh trứng với nước mắm.
Xào cà chua với dầu ăn cho mềm.
Đổ trứng vào, đảo nhẹ đến khi chín.
Rắc hành lá.', 'Beat the eggs with fish sauce.
Soften the tomato in oil.
Pour in the eggs and stir gently until set.
Finish with scallion.', 'NIN-2017', 'https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (12, 'Trứng gà', 'Chicken egg', 120, 150, 12.96, 1.25, 10.33, 'NIN-2017-9001');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (12, 'Cà chua', 'Tomato', 150, 24, 0.6, 4.77, 0.23, 'NIN-2017-4005');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (12, 'Dầu ăn', 'Vegetable oil', 10, 897, 0, 0, 99.7, 'NIN-2017-6002');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (12, 'Hành lá', 'Scallion', 10, 26, 1.3, 5.2, 0, 'NIN-2017-4038');
INSERT INTO recipe_ingredients (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g, source_code) VALUES (12, 'Nước mắm', 'Fish sauce', 5, 35, 5.06, 3.64, 0.01, 'NIN-2017-13017');
