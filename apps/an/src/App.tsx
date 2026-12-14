import { useEffect } from "react";
import { useLang } from "@calcal/i18n";
import { AppShell, ErrorState, setPageMeta, useRoute } from "@calcal/ui";
import { Planner } from "./Planner";
import { PlannerSkeleton } from "./components/planner-skeleton";
import { useFoods, useMeta, useRecipes } from "./lib/hooks";

export function App() {
	const { t } = useLang();
	const route = useRoute();
	const meta = useMeta();
	const foods = useFoods();
	const recipes = useRecipes();

	useEffect(() => {
		setPageMeta(t.planner.title, t.planner.intro);
	}, [t]);

	const loading =
		meta.status === "loading" || foods.status === "loading" || recipes.status === "loading";
	const failed = meta.status === "error" || foods.status === "error" || recipes.status === "error";

	return (
		<AppShell current="an">
			<h1 className="mt-0 text-4xl">{t.planner.title}</h1>
			<p className="max-w-prose text-muted">{t.planner.intro}</p>
			{loading ? <PlannerSkeleton /> : null}
			{failed ? (
				<ErrorState
					onRetry={() => {
						meta.reload();
						foods.reload();
						recipes.reload();
					}}
				/>
			) : null}
			{meta.status === "ready" && foods.status === "ready" && recipes.status === "ready" ? (
				<Planner
					meta={meta.data}
					foods={foods.data}
					recipes={recipes.data}
					initialSearch={route.search}
				/>
			) : null}
		</AppShell>
	);
}
