import { useEffect } from "react";
import type { ReactNode } from "react";
import { AppShell, matchPath, useRoute } from "@calcal/ui";
import { BrowsePage } from "./pages/BrowsePage";
import { FoodPage } from "./pages/FoodPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RecipePage } from "./pages/RecipePage";
import { SourcesPage } from "./pages/SourcesPage";

export function App() {
	const route = useRoute();
	const lookupPath =
		route.path === "/lookup"
			? "/"
			: route.path.startsWith("/lookup/")
				? route.path.slice("/lookup".length)
				: "/";

	useEffect(() => {
		window.scrollTo({ top: 0 });
	}, [route.path]);

	const foodMatch = matchPath("/foods/:slug", lookupPath);
	const recipeMatch = matchPath("/recipes/:slug", lookupPath);

	let page: ReactNode;
	if (lookupPath === "/") {
		page = <BrowsePage initialTab={route.search.get("tab") === "recipes" ? "recipes" : "foods"} />;
	} else if (foodMatch?.slug) {
		page = <FoodPage slug={foodMatch.slug} />;
	} else if (recipeMatch?.slug) {
		page = <RecipePage slug={recipeMatch.slug} />;
	} else if (lookupPath === "/sources") {
		page = <SourcesPage />;
	} else {
		page = <NotFoundPage />;
	}

	return <AppShell current="traCuu">{page}</AppShell>;
}
