export { cn } from "./lib/cn";
export { setPageMeta } from "./lib/seo";
export { dismissLaunchVeil, initPwa, usePwaState } from "./lib/pwa";
export type { PwaState } from "./lib/pwa";
export {
	APP_URLS,
	foodHandoffUrl,
	lookupFoodUrl,
	lookupRecipeUrl,
	planHandoffUrl,
	withLang,
} from "./lib/urls";
export type { PlanHandoff } from "./lib/urls";
export { Link, matchPath, navigate, useRoute } from "./router";
export type { RouteLocation } from "./router";

export { Button, buttonVariants } from "./components/button";
export type { ButtonProps } from "./components/button";
export { Input } from "./components/input";
export { Label } from "./components/label";
export { Select, SelectItem } from "./components/select";
export { Slider } from "./components/slider";
export { Switch } from "./components/switch";
export { Tabs } from "./components/tabs";
export type { TabItem } from "./components/tabs";
export { ConfirmDialog } from "./components/confirm-dialog";
export { Dialog } from "./components/dialog";
export type { DialogProps } from "./components/dialog";
export { Segmented } from "./components/segmented";
export type { SegmentedOption } from "./components/segmented";

export { AppShell } from "./layout/app-shell";
export { Header } from "./layout/header";
export type { AppId } from "./layout/header";
export { Footer } from "./layout/footer";
export { LangToggle } from "./layout/lang-toggle";
export { PwaControls } from "./layout/pwa-controls";

export { Stat } from "./data/stat";
export { formatNumber, NutritionTable } from "./data/nutrition-table";
export type { NutritionRow } from "./data/nutrition-table";
export { MacroBar } from "./data/macro-bar";
export { ProgressBar } from "./data/progress-bar";
export { EnergyRail } from "./data/energy-rail";
export { SourceLink } from "./data/source-link";
export { ErrorState, LoadingState } from "./data/async-state";
export { FieldError } from "./components/field-error";
