import { useState } from "react";
import { useLang } from "@calcal/i18n";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import { dismissInstallPrompt, promptInstall, usePwaState } from "../lib/pwa";

export function PwaControls() {
	const { t } = useLang();
	const state = usePwaState();
	const [dialogOpen, setDialogOpen] = useState(false);

	if (!state.canInstall && !state.updateAvailable) {
		return null;
	}

	return (
		<div className="ml-1 flex items-center gap-1">
			{state.updateAvailable ? (
				<button
					type="button"
					onClick={() => window.location.reload()}
					aria-label={t.pwa.updateAria}
					title={t.pwa.updateAria}
					className="inline-flex h-9 w-9 items-center justify-center border border-line bg-surface text-ink hover:border-ink sm:h-11 sm:w-11"
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
						<path
							d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.8"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</button>
			) : null}
			{state.canInstall ? (
				<>
					<button
						type="button"
						onClick={() => setDialogOpen(true)}
						aria-label={t.pwa.install}
						title={t.pwa.install}
						className="inline-flex h-9 items-center justify-center gap-1.5 border border-line bg-surface px-2 text-xs font-medium text-ink hover:border-ink sm:h-11 sm:px-2.5"
					>
						<svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
							<path
								d="M12 3.5v10.6M7.8 10.7l4.2 4.2 4.2-4.2M4.5 18.2h15"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.8"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
						<span className="hidden sm:inline">{t.pwa.install}</span>
					</button>
					<Dialog
						open={dialogOpen}
						title={t.pwa.installTitle}
						closeLabel={t.common.close}
						onClose={() => setDialogOpen(false)}
					>
						<div className="grid gap-4">
							<img
								src="/manifest-assets/screenshot-mobile.png"
								alt={t.pwa.installScreenshotAlt}
								className="mx-auto block w-full max-w-[11rem] border border-line sm:hidden"
								loading="lazy"
							/>
							<img
								src="/manifest-assets/screenshot-wide.png"
								alt={t.pwa.installScreenshotAlt}
								className="hidden w-full border border-line sm:block"
								loading="lazy"
							/>
							<p className="m-0 text-sm text-muted">{t.pwa.installCopy}</p>
							{state.ios ? (
								<ol className="m-0 grid list-decimal gap-1 pl-5 text-sm">
									<li>{t.pwa.installIosShare}</li>
									<li>{t.pwa.installIosAdd}</li>
								</ol>
							) : null}
							<div className="flex flex-wrap justify-end gap-2">
								<Button
									type="button"
									variant="secondary"
									size="sm"
									onClick={() => {
										dismissInstallPrompt();
										setDialogOpen(false);
									}}
								>
									{t.pwa.installDismiss}
								</Button>
								{state.ios ? null : (
									<Button
										type="button"
										size="sm"
										onClick={() => {
											void promptInstall();
											setDialogOpen(false);
										}}
									>
										{t.pwa.installConfirm}
									</Button>
								)}
							</div>
						</div>
					</Dialog>
				</>
			) : null}
		</div>
	);
}
