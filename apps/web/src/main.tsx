import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LangProvider } from "@calcal/i18n";
import "@calcal/ui/styles.css";
import { initPwa } from "@calcal/ui";
import { App } from "./App";

initPwa(__APP_VERSION__, import.meta.env.PROD);

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Root element not found");
}

createRoot(rootElement).render(
	<StrictMode>
		<LangProvider>
			<App />
		</LangProvider>
	</StrictMode>,
);
