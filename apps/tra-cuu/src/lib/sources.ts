const NIN_URL = "https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham";

export function sourceUrlForCode(code: string): string {
	const match = /^USDA-SR-(\d+)$/.exec(code);
	if (match?.[1]) {
		return `https://fdc.nal.usda.gov/fdc-app.html#/food-details/${match[1]}/nutrients`;
	}
	return NIN_URL;
}

export function sourceFamilyForCode(code: string): "NIN" | "USDA" {
	return code.startsWith("USDA-") ? "USDA" : "NIN";
}
