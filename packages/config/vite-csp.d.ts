export declare const CONTENT_SECURITY_POLICY: string;

export interface CspPlugin {
	name: string;
	apply: "build";
	transformIndexHtml(): {
		tag: string;
		attrs: Record<string, string>;
		injectTo: "head-prepend";
	}[];
}

export declare function cspPlugin(): CspPlugin;
