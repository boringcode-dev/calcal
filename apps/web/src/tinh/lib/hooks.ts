import { useEffect, useState } from "react";
import type { Meta } from "@calcal/api";
import { api } from "./api";

export type MetaState =
	{ status: "loading" } | { status: "error"; error: Error } | { status: "ready"; data: Meta };

export function useMeta(): MetaState & { reload: () => void } {
	const [state, setState] = useState<MetaState>({ status: "loading" });
	const [nonce, setNonce] = useState(0);
	useEffect(() => {
		let alive = true;
		setState({ status: "loading" });
		api
			.meta()
			.then((data) => {
				if (alive) {
					setState({ status: "ready", data });
				}
			})
			.catch((error: unknown) => {
				if (alive) {
					setState({
						status: "error",
						error: error instanceof Error ? error : new Error(String(error)),
					});
				}
			});
		return () => {
			alive = false;
		};
	}, [nonce]);
	return { ...state, reload: () => setNonce((value) => value + 1) };
}
