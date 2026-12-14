// Homepage hero: the heading swaps its words once, and the portrait shifts as you scroll.
// Both only when motion is allowed; under reduced motion the CSS shows the whole heading instead.

// The heading swap: after a pause, "I shape brands & experiences" becomes "I build teams & systems that scale".
// It runs once and stops, so nothing keeps moving on its own. The pause starts only once the page is in view.
(function () {
	var heading = document.querySelector('.hero__heading');
	if (!heading || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

	var delay = 3000;

	// Each slot starts as wide as its longer word (the last, "that scale", starts with no width). Just before the swap, measure both words (in em, so it
	// holds if the heading resizes) so the slot can ease from the first word's width to the second's.
	function swap() {
		var size = parseFloat(window.getComputedStyle(heading).fontSize);
		heading.querySelectorAll('.hero__slot').forEach(function (slot) {
			var words = slot.children;
			slot.style.setProperty('--slot-from', (words[0].getBoundingClientRect().width / size).toFixed(3) + 'em');
			slot.style.setProperty('--slot-to', (words[1].getBoundingClientRect().width / size).toFixed(3) + 'em');
		});
		heading.getBoundingClientRect(); // apply the starting widths before the transition begins
		heading.classList.add('is-swapped');
	}

	function start() {
		window.setTimeout(swap, delay);
	}

	if (document.visibilityState === 'visible') {
		start();
	} else {
		document.addEventListener('visibilitychange', function wait() {
			if (document.visibilityState !== 'visible') return;
			document.removeEventListener('visibilitychange', wait);
			start();
		});
	}
})();

// The portrait shift: sets --hero-shift as you scroll; the CSS applies it only when motion is allowed.
(function () {
	var image = document.querySelector('.hero__image');
	if (!image) return;

	var motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
	var rate = 0.12; // extra upward travel for each pixel scrolled
	var ticking = false;

	function update() {
		ticking = false;
		var y = Math.min(window.scrollY, window.innerHeight); // stop once the hero is out of view
		image.style.setProperty('--hero-shift', motion.matches ? (-y * rate).toFixed(1) + 'px' : '0px');
	}

	window.addEventListener('scroll', function () {
		if (!ticking) {
			ticking = true;
			window.requestAnimationFrame(update);
		}
	}, { passive: true });
	motion.addEventListener('change', update);
	update();
})();
