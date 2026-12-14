interface ImportMetaEnv {
	readonly VITE_TINH_URL?: string;
	readonly VITE_AN_URL?: string;
	readonly VITE_TRA_CUU_URL?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
