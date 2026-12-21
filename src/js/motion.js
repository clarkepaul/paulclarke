// One header control for the page's moving parts (the hero's background lines and the logo bar).
// Pressing it pauses or plays them all, as WCAG 2.2.2 asks for motion that keeps going; the choice is
// remembered. It shows only on pages that load this script, and not under reduced motion, where
// nothing moves. Scripts read data-motion-paused on <html> and listen for the "motionchange" event.
(() => {
	const button = document.querySelector('[data-motion-toggle]');
	if (!button || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const root = document.documentElement;
	let paused = false;
	try { paused = localStorage.getItem('motion') === 'paused'; } catch (e) {}

	function sync() {
		root.toggleAttribute('data-motion-paused', paused);
		button.setAttribute('aria-pressed', String(paused));
	}

	button.addEventListener('click', () => {
		paused = !paused;
		// Storage can be blocked; the control still works for this page
		try {
			if (paused) localStorage.setItem('motion', 'paused');
			else localStorage.removeItem('motion');
		} catch (e) {}
		sync();
		document.dispatchEvent(new CustomEvent('motionchange', { detail: { paused } }));
	});

	sync();
	button.hidden = false;
})();
