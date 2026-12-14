export interface SitemapEntry {
	loc: string;
	changefreq?: "daily" | "weekly" | "monthly";
	priority?: number;
}

const XML_ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&apos;",
};

function escapeXml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => XML_ESCAPES[character] ?? character);
}

export function renderSitemap(entries: SitemapEntry[]): string {
	const urls = entries
		.map((entry) => {
			const changefreq = entry.changefreq
				? `\n    <changefreq>${entry.changefreq}</changefreq>`
				: "";
			const priority =
				entry.priority === undefined
					? ""
					: `\n    <priority>${entry.priority.toFixed(1)}</priority>`;
			return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${changefreq}${priority}\n  </url>`;
		})
		.join("\n");
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function renderRobots(sitemapUrls: string[]): string {
	return ["User-agent: *", "Allow: /", ...sitemapUrls.map((url) => `Sitemap: ${url}`), ""].join(
		"\n",
	);
}
