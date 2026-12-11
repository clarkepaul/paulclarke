// Homepage hero: the portrait moves a little faster than the page as you scroll, so it reads as its
// own layer. Sets --hero-shift on the portrait; the CSS applies it only when motion is allowed.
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
