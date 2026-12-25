import { useEffect } from "react";
import { dismissLaunchVeil, useRoute } from "@calcal/ui";
import { App as PlanApp } from "./plan/App";
import { App as LookupApp } from "./lookup/App";
import { App as TinhApp } from "./tinh/App";

export function App() {
	const route = useRoute();

	useEffect(() => {
		dismissLaunchVeil();
	}, []);

	useEffect(() => {
		window.scrollTo({ top: 0 });
	}, [route.path]);

	if (route.path === "/plan" || route.path.startsWith("/plan/")) {
		return <PlanApp />;
	}
	if (route.path === "/lookup" || route.path.startsWith("/lookup/")) {
		return <LookupApp />;
	}
	return <TinhApp />;
}
