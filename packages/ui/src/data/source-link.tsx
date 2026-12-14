export function SourceLink({ code, url }: { code: string; url: string }) {
	return (
		<a
			href={url}
			target="_blank"
			rel="noreferrer"
			className="inline-flex items-center gap-1 text-xs text-accent underline underline-offset-2 hover:text-accent-strong"
			title={code}
		>
			{code}
			<span aria-hidden="true">↗</span>
		</a>
	);
}
