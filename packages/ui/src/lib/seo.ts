function setMetaContent(selector: string, content: string): void {
	const tag = document.querySelector<HTMLMetaElement>(selector);
	if (tag) {
		tag.content = content;
	}
}

export function setPageMeta(title: string, description: string): void {
	document.title = title;
	setMetaContent('meta[name="description"]', description);
	setMetaContent('meta[property="og:title"]', title);
	setMetaContent('meta[property="og:description"]', description);

	let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
	if (!canonical) {
		canonical = document.createElement("link");
		canonical.rel = "canonical";
		document.head.appendChild(canonical);
	}
	canonical.href = `${window.location.origin}${window.location.pathname}`;
}
