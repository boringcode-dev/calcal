(() => {
	const standalone =
		window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
		window.navigator.standalone === true;
	if (standalone) {
		document.documentElement.dataset.standalone = "true";
	}
})();
