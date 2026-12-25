import type { Meta } from "./types";

export const META: Meta = {
	activityFactors: [
		{ id: "sedentary", factor: 1.2 },
		{ id: "light", factor: 1.375 },
		{ id: "moderate", factor: 1.55 },
		{ id: "very", factor: 1.725 },
		{ id: "extra", factor: 1.9 },
	],
	formulas: [
		{
			id: "mifflin",
			name: "Mifflin-St Jeor",
			citation:
				"Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.",
			url: "https://doi.org/10.1093/ajcn/51.2.241",
		},
		{
			id: "harris-benedict",
			name: "Harris-Benedict (revised)",
			citation:
				"Roza AM, Shizgal HM. The Harris Benedict equation reevaluated: resting energy requirements and the body cell mass. Am J Clin Nutr. 1984;40(1):168-182.",
			url: "https://doi.org/10.1093/ajcn/40.1.168",
		},
		{
			id: "katch-mcardle",
			name: "Katch-McArdle",
			citation:
				"McArdle WD, Katch FI, Katch VL. Exercise Physiology: Nutrition, Energy, and Human Performance. Lippincott Williams & Wilkins.",
			url: "https://openlibrary.org/isbn/9781451191554",
		},
		{
			id: "tdee",
			name: "TDEE activity factors",
			citation:
				"FAO/WHO/UNU. Human Energy Requirements: Report of a Joint FAO/WHO/UNU Expert Consultation. Rome, 2004.",
			url: "https://www.fao.org/3/y5686e/y5686e00.htm",
		},
		{
			id: "energy-balance",
			name: "Energy balance constant",
			citation:
				"Wishnofsky M. Caloric equivalents of gained or lost weight. Am J Clin Nutr. 1958;6(5):542-546. Dynamic-model caveat: Hall KD. What is the required energy deficit per unit weight loss? Int J Obes. 2008;32:573-576.",
			url: "https://doi.org/10.1093/ajcn/6.5.542",
		},
		{
			id: "protein",
			name: "Protein intake range",
			citation:
				"Jager R, Kerksick CM, Campbell BI, et al. International Society of Sports Nutrition Position Stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.",
			url: "https://doi.org/10.1186/s12970-017-0177-8",
		},
		{
			id: "fat",
			name: "Fat intake range",
			citation:
				"Institute of Medicine. Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids. National Academies Press, 2005.",
			url: "https://doi.org/10.17226/10490",
		},
		{
			id: "recomp",
			name: "Body recomposition",
			citation:
				"Barakat C, Pearson J, Escalante G, Campbell B, De Souza EO. Body Recomposition: Can Trained Individuals Build Muscle and Lose Fat at the Same Time? Strength Cond J. 2020;42(5):7-21.",
			url: "https://doi.org/10.1519/SSC.0000000000000584",
		},
	],
	macroRanges: {
		proteinGPerKg: { lose: 2.2, recomp: 2.2, maintain: 1.8, muscle: 2.0, gain: 1.6 },
		fatEnergyPct: { lose: 30, recomp: 25, maintain: 30, muscle: 25, gain: 25 },
		fatFloorGPerKg: 0.5,
		fatPctMin: 20,
		fatPctMax: 35,
	},
	energy: {
		kcalPerKgFat: 7700,
		proteinKcalPerG: 4,
		carbsKcalPerG: 4,
		fatKcalPerG: 9,
	},
	mealPlan: {
		defaultMeals: 3,
		minMeals: 1,
		maxMeals: 6,
		defaultSnacks: 1,
		minSnacks: 0,
		maxSnacks: 6,
		servingStep: 0.5,
	},
	defaults: {
		sex: "male",
		age: 30,
		weightKg: 65,
		heightCm: 165,
		activity: "moderate",
		goal: "maintain",
		paceKgPerWeek: 0.5,
		durationWeeks: 8,
	},
	limits: {
		ageMin: 14,
		ageMax: 100,
		weightMin: 30,
		weightMax: 300,
		heightMin: 120,
		heightMax: 250,
		bodyFatMin: 3,
		bodyFatMax: 60,
		paceMin: 0.25,
		paceMax: 1,
		durationMin: 1,
		durationMax: 52,
		queryMax: 80,
		mealRatioTotal: 1,
		targetKcalMin: 500,
		targetKcalMax: 10000,
		macroMaxG: 1000,
	},
	sources: [
		{
			code: "NIN-2017",
			family: "NIN",
			label: "Bảng thành phần dinh dưỡng thực phẩm Việt Nam 2017 — Viện Dinh dưỡng",
			url: "https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham",
		},
		{
			code: "USDA-SR-2018",
			family: "USDA",
			label: "USDA FoodData Central — SR Legacy 2018",
			url: "https://fdc.nal.usda.gov/",
		},
	],
};
