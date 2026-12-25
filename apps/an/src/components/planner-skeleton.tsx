import { useLang } from "@calcal/i18n";

export function PlannerSkeleton() {
	const { t } = useLang();
	return (
		<div>
			<p role="status" className="sr-only">
				{t.common.loading}
			</p>
			<div aria-hidden="true" className="mt-6">
				<div className="h-44 border border-line bg-surface" />
				<div className="mt-4 h-8" />
				<div className="grid gap-3">
					{[0, 1, 2, 3].map((index) => (
						<div key={index} className="h-28 border border-line bg-surface" />
					))}
				</div>
			</div>
		</div>
	);
}
