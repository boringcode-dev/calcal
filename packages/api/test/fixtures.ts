import { env } from "cloudflare:workers";

const NIN_URL = "https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham";

const FOODS = [
	{
		slug: "com-trang",
		nameVi: "Cơm trắng",
		nameEn: "White rice, cooked",
		category: "carb",
		group: "carb",
		kcal: 116,
		protein: 2.6,
		carbs: 25.6,
		fat: 0.3,
		servingG: 150,
		labelVi: "1 bát",
		labelEn: "1 bowl",
		code: "NIN-2017-1283",
	},
	{
		slug: "pho-tuoi",
		nameVi: "Phở tươi",
		nameEn: "Fresh rice noodles",
		category: "carb",
		group: "carb",
		kcal: 110,
		protein: 2.5,
		carbs: 24.2,
		fat: 0.2,
		servingG: 200,
		labelVi: "1 vắt",
		labelEn: "1 bundle",
		code: "NIN-2017-1284",
	},
	{
		slug: "uc-ga",
		nameVi: "Ức gà",
		nameEn: "Chicken breast, raw",
		category: "protein",
		group: "protein",
		kcal: 165,
		protein: 31,
		carbs: 0,
		fat: 3.6,
		servingG: 100,
		labelVi: "100 g",
		labelEn: "100 g",
		code: "USDA-SR-171077",
	},
	{
		slug: "dau-an",
		nameVi: "Dầu ăn",
		nameEn: "Cooking oil",
		category: "fat",
		group: "fat",
		kcal: 884,
		protein: 0,
		carbs: 0,
		fat: 100,
		servingG: 5,
		labelVi: "1 muỗng cà phê",
		labelEn: "1 teaspoon",
		code: "USDA-SR-171413",
	},
	{
		slug: "rau-muong",
		nameVi: "Rau muống",
		nameEn: "Water spinach",
		category: "mixed",
		group: "vegetable",
		kcal: 23,
		protein: 2.6,
		carbs: 3.6,
		fat: 0.3,
		servingG: 100,
		labelVi: "1 bó nhỏ",
		labelEn: "1 small bunch",
		code: "NIN-2017-2060",
	},
	{
		slug: "dau-phu",
		nameVi: "Đậu phụ",
		nameEn: "Tofu",
		category: "protein",
		group: "protein",
		kcal: 76,
		protein: 8.1,
		carbs: 1.9,
		fat: 4.8,
		servingG: 100,
		labelVi: "1 miếng",
		labelEn: "1 block",
		code: "NIN-2017-0402",
	},
] as const;

export async function insertFixtures(): Promise<void> {
	const statements = FOODS.map((food) =>
		env.DB.prepare(
			`INSERT INTO foods
			 (slug, name_vi, name_en, category, food_group, kcal, protein, carbs, fat,
			  serving_g, serving_label_vi, serving_label_en, source_code, source_url)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		).bind(
			food.slug,
			food.nameVi,
			food.nameEn,
			food.category,
			food.group,
			food.kcal,
			food.protein,
			food.carbs,
			food.fat,
			food.servingG,
			food.labelVi,
			food.labelEn,
			food.code,
			NIN_URL,
		),
	);

	for (const statement of statements) {
		await statement.run();
	}

	const recipes = [
		{
			slug: "pho-bo",
			nameVi: "Phở bò",
			nameEn: "Beef pho",
			kind: "main",
			servings: 2,
			stepsVi: "Đun nước dùng.\nTrần bánh phở.\nXếp thịt và chan nước.",
			stepsEn: "Simmer the broth.\nBlanch the noodles.\nTop with beef and ladle broth.",
			ingredients: [
				["Bánh phở", "Rice noodles", 300, 110, 2.5, 24.2, 0.2, "NIN-2017-1284"],
				["Thịt bò", "Beef", 200, 250, 26, 0, 15, "USDA-SR-174032"],
				["Hành lá", "Scallion", 20, 32, 1.8, 4.6, 0.4, "NIN-2017-2130"],
			],
		},
		{
			slug: "chao-ga",
			nameVi: "Cháo gà",
			nameEn: "Chicken congee",
			kind: "breakfast",
			servings: 2,
			stepsVi: "Nấu gạo với nước.\nXé gà.\nNêm và rắc hành.",
			stepsEn: "Simmer rice in water.\nShred the chicken.\nSeason and finish with scallion.",
			ingredients: [
				["Gạo tẻ", "White rice", 100, 344, 7.9, 75.9, 1, "NIN-2017-0001"],
				["Ức gà", "Chicken breast", 150, 165, 31, 0, 3.6, "USDA-SR-171077"],
			],
		},
		{
			slug: "sinh-to-chuoi",
			nameVi: "Sinh tố chuối",
			nameEn: "Banana smoothie",
			kind: "snack",
			servings: 1,
			stepsVi: "Xay chuối với sữa và đá.",
			stepsEn: "Blend banana with milk and ice.",
			ingredients: [
				["Chuối", "Banana", 120, 89, 1.1, 22.8, 0.3, "USDA-SR-173944"],
				["Sữa tươi", "Milk", 200, 61, 3.2, 4.8, 3.3, "NIN-2017-5001"],
			],
		},
	] as const;

	for (const recipe of recipes) {
		const inserted = await env.DB.prepare(
			`INSERT INTO recipes
			 (slug, name_vi, name_en, meal_kind, servings, steps_vi, steps_en, source_code, source_url)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
		)
			.bind(
				recipe.slug,
				recipe.nameVi,
				recipe.nameEn,
				recipe.kind,
				recipe.servings,
				recipe.stepsVi,
				recipe.stepsEn,
				"NIN-2017",
				NIN_URL,
			)
			.first<{ id: number }>();
		if (!inserted) {
			throw new Error(`Could not insert recipe ${recipe.slug}`);
		}
		for (const ingredient of recipe.ingredients) {
			await env.DB.prepare(
				`INSERT INTO recipe_ingredients
				 (recipe_id, name_vi, name_en, grams, kcal_per_100g, protein_per_100g,
				  carbs_per_100g, fat_per_100g, source_code)
				 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			)
				.bind(inserted.id, ...ingredient)
				.run();
		}
	}
}
