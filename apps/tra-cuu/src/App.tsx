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

	useEffect(() => {
		window.scrollTo({ top: 0 });
	}, [route.path]);

	const foodMatch = matchPath("/thuc-pham/:slug", route.path);
	const recipeMatch = matchPath("/mon-an/:slug", route.path);

	let page: ReactNode;
	if (route.path === "/") {
		page = <BrowsePage initialTab={route.search.get("tab") === "recipes" ? "recipes" : "foods"} />;
	} else if (foodMatch?.slug) {
		page = <FoodPage slug={foodMatch.slug} />;
	} else if (recipeMatch?.slug) {
		page = <RecipePage slug={recipeMatch.slug} />;
	} else if (route.path === "/nguon") {
		page = <SourcesPage />;
	} else {
		page = <NotFoundPage />;
	}

	return <AppShell current="traCuu">{page}</AppShell>;
}
