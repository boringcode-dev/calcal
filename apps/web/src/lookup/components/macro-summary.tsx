import type { Nutrition } from "@calcal/api";
import { useLang } from "@calcal/i18n";
import { formatNumber } from "@calcal/ui";

export function MacroSummary({ nutrition }: { nutrition: Nutrition }) {
	const { t } = useLang();
	return (
		<p className="tnum m-0 text-sm text-muted">
			{t.common.protein} {formatNumber(nutrition.protein)} g · {t.common.carbs}{" "}
			{formatNumber(nutrition.carbs)} g · {t.common.fat} {formatNumber(nutrition.fat)} g
		</p>
	);
}
