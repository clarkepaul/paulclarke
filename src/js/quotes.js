// Homepage quotes: one LinkedIn recommendation at a time, with previous and next buttons.
// It starts on a random quote and never moves on its own. Without JavaScript every quote shows.
(function () {
	var carousel = document.querySelector('[data-carousel]');
	if (!carousel) return;

	var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-slide]'));
	if (slides.length < 2) return;

	var prev = carousel.querySelector('[data-carousel-prev]');
	var next = carousel.querySelector('[data-carousel-next]');
	var status = carousel.querySelector('[data-carousel-status]');
	var current = Math.floor(Math.random() * slides.length);

	function show(index, announce) {
		current = (index + slides.length) % slides.length;
		slides.forEach(function (slide, i) {
			var on = i === current;
			slide.classList.toggle('is-current', on);
			// Hidden quotes stay in the layout, so the section keeps the height of the longest and nothing jumps
			slide.setAttribute('aria-hidden', on ? 'false' : 'true');
		});
		if (announce && status) {
			var name = slides[current].querySelector('figcaption strong');
			status.textContent = 'Quote ' + (current + 1) + ' of ' + slides.length + (name ? ', from ' + name.textContent : '');
		}
	}

	slides.forEach(function (slide, i) {
		slide.setAttribute('aria-roledescription', 'slide');
		slide.setAttribute('aria-label', (i + 1) + ' of ' + slides.length);
	});
	carousel.setAttribute('role', 'group');
	carousel.setAttribute('aria-roledescription', 'carousel');
	carousel.setAttribute('aria-label', 'Recommendations from LinkedIn');

	prev.addEventListener('click', function () { show(current - 1, true); });
	next.addEventListener('click', function () { show(current + 1, true); });

	// Left and right arrow keys work too while focus is on either button
	carousel.addEventListener('keydown', function (e) {
		if (e.target !== prev && e.target !== next) return;
		if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1, true); prev.focus(); }
		if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1, true); next.focus(); }
	});

	prev.hidden = false;
	next.hidden = false;
	carousel.classList.add('is-carousel');
	show(current, false);
})();
