import { useState } from "react";
import type { Food, FoodGroup, Recipe } from "@calcal/calc";
import { useLang } from "@calcal/i18n";
import { Button, cn, Dialog, formatNumber, Input, Segmented } from "@calcal/ui";
import { ALL_GROUPS } from "../lib/plan";

function fold(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/\u0111/g, "d")
		.replace(/\u0110/g, "D")
		.toLowerCase();
}

function FoodPicker({
	foods,
	selectedSlugs,
	onSelectionChange,
}: {
	foods: Food[];
	selectedSlugs: string[];
	onSelectionChange: (slugs: string[]) => void;
}) {
	const { t, lang } = useLang();
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<"all" | FoodGroup>("all");
	const selected = new Set(selectedSlugs);
	const nameFor = (food: Food) => (lang === "vi" ? food.nameVi : (food.nameEn ?? food.nameVi));
	const groupLabels: Record<FoodGroup, string> = {
		protein: t.planner.groupProtein,
		carb: t.planner.groupCarb,
		fat: t.planner.groupFat,
		vegetable: t.planner.groupVegetable,
	};
	const filterOptions: { value: "all" | FoodGroup; label: string }[] = [
		{ value: "all", label: t.common.all },
		...ALL_GROUPS.map((group) => ({ value: group, label: groupLabels[group] })),
	];

	const needle = fold(query.trim());
	const filtered = foods
		.filter((food) => {
			if (filter !== "all" && food.group !== filter) {
				return false;
			}
			return needle === "" ? true : fold(`${food.nameVi} ${food.nameEn ?? ""}`).includes(needle);
		})
		.slice()
		.sort((a, b) => {
			const groupDelta = ALL_GROUPS.indexOf(a.group) - ALL_GROUPS.indexOf(b.group);
			return groupDelta !== 0 ? groupDelta : nameFor(a).localeCompare(nameFor(b));
		});

	const toggle = (slug: string) => {
		onSelectionChange(
			selected.has(slug) ? selectedSlugs.filter((item) => item !== slug) : [...selectedSlugs, slug],
		);
	};

	return (
		<div>
			<p className="m-0 text-xs text-muted">{t.planner.pickFoodsHint}</p>
			<Input
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				placeholder={t.planner.searchFoods}
				aria-label={t.planner.searchFoods}
				className="mt-3"
			/>
			<Segmented
				label={t.planner.groups}
				value={filter}
				options={filterOptions}
				onChange={setFilter}
				className="mt-3"
			/>
			{filtered.length === 0 ? (
				<p className="mt-3 text-sm text-muted">{t.common.noResults}</p>
			) : (
				<div className="mt-3 grid max-h-80 grid-cols-2 gap-1 overflow-y-auto pr-1 sm:grid-cols-3">
					{filtered.map((food) => {
						const active = selected.has(food.slug);
						return (
							<button
								key={food.slug}
								type="button"
								aria-pressed={active}
								title={nameFor(food)}
								onClick={() => toggle(food.slug)}
								className={cn(
									"inline-flex h-9 items-center border px-2 text-left text-sm font-medium sm:h-11",
									active
										? "border-ink bg-ink text-paper"
										: "border-line bg-surface text-ink hover:border-ink",
								)}
							>
								<span className="truncate">{nameFor(food)}</span>
							</button>
						);
					})}
				</div>
			)}
			<div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="tnum text-muted">
					{selectedSlugs.length} {t.planner.selectedFoods}
				</span>
				{selectedSlugs.length > 0 ? (
					<button
						type="button"
						onClick={() => onSelectionChange([])}
						className="text-accent underline underline-offset-2 hover:text-accent-strong"
					>
						{t.planner.clearSelection}
					</button>
				) : (
					<span className="text-muted">{t.planner.pickFoodsEmpty}</span>
				)}
			</div>
		</div>
	);
}

function RecipePicker({
	recipes,
	selectedSlugs,
	maxRecipes,
	onSelectionChange,
}: {
	recipes: Recipe[];
	selectedSlugs: string[];
	maxRecipes: number;
	onSelectionChange: (slugs: string[]) => void;
}) {
	const { t, lang } = useLang();
	const [query, setQuery] = useState("");
	const selected = new Set(selectedSlugs);
	const nameFor = (recipe: Recipe) =>
		lang === "vi" ? recipe.nameVi : (recipe.nameEn ?? recipe.nameVi);
	const needle = fold(query.trim());
	const filtered = recipes.filter((recipe) =>
		needle === "" ? true : fold(`${recipe.nameVi} ${recipe.nameEn ?? ""}`).includes(needle),
	);

	const toggle = (slug: string) => {
		onSelectionChange(
			selected.has(slug) ? selectedSlugs.filter((item) => item !== slug) : [...selectedSlugs, slug],
		);
	};

	return (
		<div>
			<p className="m-0 text-xs text-muted">{t.planner.pickRecipesHint}</p>
			<Input
				type="search"
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				placeholder={t.planner.searchRecipes}
				aria-label={t.planner.searchRecipes}
				className="mt-3"
			/>
			{filtered.length === 0 ? (
				<p className="mt-3 text-sm text-muted">{t.common.noResults}</p>
			) : (
				<div className="mt-3 grid max-h-80 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
					{filtered.map((recipe) => {
						const active = selected.has(recipe.slug);
						const disabled = !active && selectedSlugs.length >= maxRecipes;
						return (
							<button
								key={recipe.slug}
								type="button"
								aria-pressed={active}
								disabled={disabled}
								title={nameFor(recipe)}
								onClick={() => toggle(recipe.slug)}
								className={cn(
									"inline-flex min-h-9 items-center justify-between gap-2 border px-2 py-1 text-left text-sm font-medium sm:min-h-11 sm:px-3",
									active
										? "border-ink bg-ink text-paper"
										: "border-line bg-surface text-ink hover:border-ink",
									disabled && "cursor-not-allowed opacity-40 hover:border-line",
								)}
							>
								<span className="min-w-0 truncate">{nameFor(recipe)}</span>
								<span
									className={cn(
										"tnum shrink-0 text-xs font-normal",
										active ? "text-paper/75" : "text-muted",
									)}
								>
									{formatNumber(recipe.perServing.kcal)} {t.common.kcal}
								</span>
							</button>
						);
					})}
				</div>
			)}
			<div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="tnum text-muted">
					{selectedSlugs.length}/{maxRecipes} {t.planner.selectedRecipes}
				</span>
				{selectedSlugs.length > 0 ? (
					<button
						type="button"
						onClick={() => onSelectionChange([])}
						className="text-accent underline underline-offset-2 hover:text-accent-strong"
					>
						{t.planner.clearSelection}
					</button>
				) : (
					<span className="text-muted">{t.planner.pickRecipesEmpty}</span>
				)}
			</div>
			<p className="mt-1 text-xs text-muted">{t.planner.pickRecipesLimit}</p>
		</div>
	);
}

export function PlanPickerDialog({
	open,
	foods,
	recipes,
	maxRecipes,
	usedFoodSlugs,
	usedRecipeSlugs,
	onClose,
	onAuto,
	onFoods,
	onRecipes,
}: {
	open: boolean;
	foods: Food[];
	recipes: Recipe[];
	maxRecipes: number;
	usedFoodSlugs: string[];
	usedRecipeSlugs: string[];
	onClose: () => void;
	onAuto: () => void;
	onFoods: (slugs: string[]) => void;
	onRecipes: (slugs: string[]) => void;
}) {
	const { t } = useLang();
	const [step, setStep] = useState<"choose" | "foods" | "recipes">("choose");
	const [selectedFoodSlugs, setSelectedFoodSlugs] = useState<string[]>([]);
	const [selectedRecipeSlugs, setSelectedRecipeSlugs] = useState<string[]>([]);

	const closeAndReset = () => {
		setStep("choose");
		onClose();
	};

	const beginFoods = () => {
		setSelectedFoodSlugs(usedFoodSlugs.filter((slug) => foods.some((food) => food.slug === slug)));
		setStep("foods");
	};

	const beginRecipes = () => {
		setSelectedRecipeSlugs(
			usedRecipeSlugs
				.filter((slug) => recipes.some((recipe) => recipe.slug === slug))
				.slice(0, maxRecipes),
		);
		setStep("recipes");
	};

	const title =
		step === "choose"
			? t.planner.regenerate
			: step === "foods"
				? t.planner.pickFoodsTitle
				: t.planner.pickRecipesTitle;

	return (
		<Dialog open={open} title={title} closeLabel={t.common.close} onClose={closeAndReset}>
			{step === "choose" ? (
				<div>
					<p className="m-0 text-sm text-muted">{t.planner.regenerateConfirm}</p>
					<div className="mt-4 grid gap-2">
						<button
							type="button"
							onClick={onAuto}
							className="block w-full border border-line bg-surface p-3 text-left hover:border-ink"
						>
							<span className="block font-medium">{t.planner.modeAuto}</span>
							<span className="mt-0.5 block text-xs text-muted">{t.planner.modeAutoHint}</span>
						</button>
						<button
							type="button"
							onClick={beginFoods}
							className="block w-full border border-line bg-surface p-3 text-left hover:border-ink"
						>
							<span className="block font-medium">{t.planner.modeFoods}</span>
							<span className="mt-0.5 block text-xs text-muted">{t.planner.modeFoodsHint}</span>
						</button>
						<button
							type="button"
							onClick={beginRecipes}
							className="block w-full border border-line bg-surface p-3 text-left hover:border-ink"
						>
							<span className="block font-medium">{t.planner.modeRecipes}</span>
							<span className="mt-0.5 block text-xs text-muted">{t.planner.modeRecipesHint}</span>
						</button>
					</div>
					<div className="mt-5 flex justify-end">
						<Button type="button" variant="secondary" size="sm" onClick={closeAndReset}>
							{t.common.cancel}
						</Button>
					</div>
				</div>
			) : null}

			{step === "foods" ? (
				<div>
					<FoodPicker
						foods={foods}
						selectedSlugs={selectedFoodSlugs}
						onSelectionChange={setSelectedFoodSlugs}
					/>
					<div className="mt-5 flex flex-wrap items-center justify-between gap-2">
						<Button type="button" variant="secondary" size="sm" onClick={() => setStep("choose")}>
							{t.common.back}
						</Button>
						<Button
							type="button"
							size="sm"
							disabled={selectedFoodSlugs.length === 0}
							onClick={() => {
								onFoods(selectedFoodSlugs);
								setStep("choose");
							}}
						>
							{t.planner.generate}
						</Button>
					</div>
				</div>
			) : null}

			{step === "recipes" ? (
				<div>
					<RecipePicker
						recipes={recipes}
						selectedSlugs={selectedRecipeSlugs}
						maxRecipes={maxRecipes}
						onSelectionChange={setSelectedRecipeSlugs}
					/>
					<div className="mt-5 flex flex-wrap items-center justify-between gap-2">
						<Button type="button" variant="secondary" size="sm" onClick={() => setStep("choose")}>
							{t.common.back}
						</Button>
						<Button
							type="button"
							size="sm"
							disabled={selectedRecipeSlugs.length === 0}
							onClick={() => {
								onRecipes(selectedRecipeSlugs);
								setStep("choose");
							}}
						>
							{t.planner.generate}
						</Button>
					</div>
				</div>
			) : null}
		</Dialog>
	);
}
