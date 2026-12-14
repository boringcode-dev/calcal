import { useLang } from "@calcal/i18n";

export function PlannerSkeleton() {
	const { t } = useLang();
	return (
		<div>
			<p role="status" className="sr-only">
				{t.common.loading}
			</p>
			<div aria-hidden="true" className="mt-6">
				<div className="h-36 border border-line bg-surface" />
				<div className="mt-6 h-24 border-t border-line" />
				<div className="mt-6 h-64 border border-line bg-surface" />
				<div className="mt-6 grid gap-5">
					{[0, 1, 2, 3].map((index) => (
						<div key={index} className="h-72 border border-line bg-surface" />
					))}
				</div>
			</div>
		</div>
	);
}
