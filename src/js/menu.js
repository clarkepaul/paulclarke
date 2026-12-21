// Phone menu: below 768px the main navigation sits behind a menu button and opens over the whole window.
// The script adds .has-menu to the header, so without JavaScript the links simply stay in the header.
// While open, the page behind does not scroll, Tab stays within the header, and Escape closes it.
(function () {
	var header = document.querySelector('.site-header');
	var button = header && header.querySelector('.menu-toggle');
	var nav = header && header.querySelector('.site-nav');
	if (!button || !nav) return;
	var root = document.documentElement;
	var phone = window.matchMedia('(max-width: 767px)');

	header.classList.add('has-menu');
	button.hidden = false;

	function isOpen() {
		return button.getAttribute('aria-expanded') === 'true';
	}

	function setOpen(open, returnFocus) {
		button.setAttribute('aria-expanded', String(open));
		header.classList.toggle('is-open', open);
		root.classList.toggle('menu-open', open);
		if (open) {
			// The overlay starts under the header, whatever its height
			header.style.setProperty('--menu-top', header.getBoundingClientRect().bottom + 'px');
			var first = nav.querySelector('a');
			if (first) first.focus();
		} else if (returnFocus) {
			button.focus();
		}
	}

	button.addEventListener('click', function () {
		setOpen(!isOpen(), false);
	});

	document.addEventListener('keydown', function (e) {
		if (!isOpen()) return;
		if (e.key === 'Escape') {
			setOpen(false, true);
			return;
		}
		if (e.key !== 'Tab') return;
		// Keep focus within the header (the name, the buttons and the links) while the menu covers the page
		var items = Array.prototype.filter.call(
			header.querySelectorAll('a[href], button:not([hidden])'),
			function (el) { return el.offsetParent !== null; }
		);
		var firstItem = items[0], lastItem = items[items.length - 1];
		if (e.shiftKey && document.activeElement === firstItem) {
			e.preventDefault();
			lastItem.focus();
		} else if (!e.shiftKey && document.activeElement === lastItem) {
			e.preventDefault();
			firstItem.focus();
		}
	});

	// Following a link to the page already showing (or a link within it) should still close the menu
	nav.addEventListener('click', function (e) {
		if (e.target.closest('a')) setOpen(false, false);
	});

	// Widening past the phone layout puts the links back in the header
	phone.addEventListener('change', function () {
		if (!phone.matches && isOpen()) setOpen(false, false);
	});
})();
