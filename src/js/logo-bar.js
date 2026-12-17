// Logo bar: shows a few logos at a time (two on phones, three on tablets, four from 1024px) and
// every few seconds flips each slot, left to right, to a logo not in view. The full list stays in
// the page for screen readers. A pause button stops it; it also rests while off screen or in a
// hidden tab. Under reduced motion, or without JavaScript, all the logos show at once.
(() => {
	const bar = document.querySelector('[data-logo-bar]');
	if (!bar || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const list = bar.querySelector('.logo-bar__list');
	const slotsEl = bar.querySelector('[data-logo-slots]');
	const toggle = bar.querySelector('[data-logo-toggle]');
	const toggleLabel = toggle.querySelector('[data-toggle-label]');

	const HOLD = 3000; // time each set of logos stays still
	const STAGGER = 180; // delay between one slot flipping and the next
	const FLIP = 600; // matches the transition in site.css

	const wide = window.matchMedia('(min-width: 1024px)');
	const tablet = window.matchMedia('(min-width: 768px)');

	// Each logo moves out of the list into a face of its own, keeping its height. Moving rather than
	// copying keeps the ids inside the SVGs unique.
	const faces = [...list.querySelectorAll('.logo-bar__logo')].map((svg) => {
		const face = document.createElement('span');
		face.className = 'logo-bar__face';
		face.style.setProperty('--logo-height', svg.parentElement.style.getPropertyValue('--logo-height'));
		face.append(svg);
		return face;
	});

	let slots = [];
	let queue = [];
	let timer = 0;
	let generation = 0;
	let playing = true;
	let onScreen = true;

	function build() {
		generation += 1;
		clearTimeout(timer);
		const count = wide.matches ? 4 : tablet.matches ? 3 : 2;
		faces.forEach((face) => {
			face.className = 'logo-bar__face';
			face.remove();
		});
		slotsEl.replaceChildren();
		slotsEl.style.setProperty('--slots', count);
		slots = faces.slice(0, count).map((face) => {
			const el = document.createElement('span');
			el.className = 'logo-bar__slot';
			el.append(face);
			slotsEl.append(el);
			return { el, current: face };
		});
		queue = faces.slice(count);
		schedule();
	}

	function flip(slot) {
		const out = slot.current;
		const next = queue.shift();
		queue.push(out);
		next.className = 'logo-bar__face is-below';
		slot.el.append(next);
		next.getBoundingClientRect(); // start the next logo from its tipped-back position
		out.classList.add('is-out');
		next.classList.remove('is-below');
		slot.current = next;
		setTimeout(() => {
			if (slot.current !== out) {
				out.remove();
				out.className = 'logo-bar__face';
			}
		}, FLIP);
	}

	function step() {
		const run = generation;
		slots.forEach((slot, i) => {
			setTimeout(() => {
				if (run === generation) flip(slot);
			}, i * STAGGER);
		});
		timer = setTimeout(step, HOLD + FLIP + (slots.length - 1) * STAGGER);
	}

	function schedule() {
		clearTimeout(timer);
		if (playing && onScreen && !document.hidden) timer = setTimeout(step, HOLD);
	}

	toggle.addEventListener('click', () => {
		playing = !playing;
		bar.classList.toggle('is-paused', !playing);
		toggleLabel.textContent = playing ? 'Pause logos' : 'Play logos';
		schedule();
	});

	document.addEventListener('visibilitychange', schedule);
	new IntersectionObserver(([entry]) => {
		onScreen = entry.isIntersecting;
		schedule();
	}).observe(bar);
	wide.addEventListener('change', build);
	tablet.addEventListener('change', build);

	list.classList.add('visually-hidden');
	bar.classList.add('is-rotating');
	toggle.hidden = false;
	build();
})();
