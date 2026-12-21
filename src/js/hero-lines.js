// Hero lines: a ribbon of eight parallel lines that grows behind the homepage hero. It starts by
// drawing the shape from Paul's Figma file (frame "Motion" in the Playground file), then keeps growing in the same turns
// and straights, steering to stay on screen and seldom crossing itself. Each line's head drifts a
// little ahead of or behind the others, and the tails fade and retract unevenly. At the start the lines
// set off one by one and fade in, so they never begin as one hard edge.
// The header's motion control (js/motion.js) pauses it; it rests while off screen or in a hidden tab.
// Under reduced motion it shows the Figma shape, still.
(() => {
	const wrap = document.querySelector('[data-hero-lines]');
	if (!wrap) return;
	const cv = wrap.querySelector('canvas');
	const ctx = cv.getContext('2d');
	const hero = wrap.closest('.hero');
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	// Geometry from the Figma frame (1096 by 664): lines 11.53 apart, and every curve's centre line
	// about 117 from its centre, so the inner line never turns tighter than 77.
	const FRAME_W = 1096, FRAME_H = 664;
	const GAP = 10, LINES = 8, R = 117.2, R_WIDE = 128.7;
	const TAIL = 1200; // how much of the ribbon shows at once
	const RATE = 2; // twice the speed of the first trial
	const SPEED = 95 * RATE; // frame units a second
	const RIGHT_BIAS = 0.5; // 0 is even; 0.5 makes paths ending at the right edge three times as likely as at the left

	const left = (a) => [Math.sin(a), -Math.cos(a)]; // left of a heading, in screen coordinates (y down)

	let segs, end, total, leads, lags, starts;

	function add(seg) {
		const p = end;
		Object.assign(seg, { u0: total, x: p.x, y: p.y, a: p.a });
		if (seg.t === 'L') {
			seg.len = seg.n;
			end = { x: p.x + Math.cos(p.a) * seg.n, y: p.y + Math.sin(p.a) * seg.n, a: p.a };
		} else {
			const l = left(p.a);
			seg.cx = p.x + seg.dir * seg.R * l[0];
			seg.cy = p.y + seg.dir * seg.R * l[1];
			seg.len = seg.R * seg.sweep;
			const a1 = p.a - seg.dir * seg.sweep;
			const l1 = left(a1);
			end = { x: seg.cx - seg.dir * seg.R * l1[0], y: seg.cy - seg.dir * seg.R * l1[1], a: a1 };
		}
		total += seg.len;
		segs.push(seg);
	}

	// The point on the line offset d from the centre line, u along a segment
	function at(s, u, d) {
		if (s.t === 'L') {
			const l = left(s.a);
			return [s.x + Math.cos(s.a) * u + d * l[0], s.y + Math.sin(s.a) * u + d * l[1]];
		}
		const a = s.a - s.dir * u / s.R;
		const l = left(a);
		const k = s.dir * s.R - d;
		return [s.cx - k * l[0], s.cy - k * l[1]];
	}

	const wobble = (amp) => Array.from({ length: LINES }, () => ({
		w1: 0.05 + Math.random() * 0.12, w2: 0.13 + Math.random() * 0.2,
		p1: Math.random() * 6.28, p2: Math.random() * 6.28, amp: amp * (0.4 + Math.random() * 0.8),
	}));
	const wob = (o, t) => o.amp * (0.5 + 0.32 * Math.sin(o.w1 * t + o.p1) + 0.18 * Math.sin(o.w2 * t + o.p2));

	// The Figma shape, joined into one path: a half circle to the right, a three-quarter loop the
	// other way, a quarter turn into the long straight, then the loop of the "P" and the drop.
	function seed() {
		segs = []; total = 0;
		end = { x: 313.6, y: 199.6 - R, a: 0 };
		add({ t: 'A', R, dir: -1, sweep: Math.PI });
		add({ t: 'A', R: R_WIDE, dir: 1, sweep: Math.PI * 1.5 });
		add({ t: 'A', R, dir: -1, sweep: Math.PI / 2 });
		add({ t: 'L', n: 320.4 });
		add({ t: 'A', R, dir: 1, sweep: Math.PI * 1.5 });
		add({ t: 'L', n: 273 });
		leads = wobble(150);
		lags = wobble(260);
		// The lines set off one by one, in a random order about a third of a second apart, each fading in
		const order = Array.from({ length: LINES }, (_, i) => i).sort(() => Math.random() - 0.5);
		starts = order.map((n) => n * 70 + Math.random() * 30);
	}
	const SEED_LEN = (() => { seed(); return total; })();

	// Choose the next turn or straight, so the ribbon stays roughly on screen and keeps clear of itself
	function grow(box) {
		const last = segs[segs.length - 1];
		const cands = [];
		if (last.t === 'A') {
			for (const n of [0.5, 1.5, 2.6, 3.6]) cands.push({ t: 'L', n: R * n * (0.7 + Math.random() * 0.6), w: 1.4 });
		}
		for (const sweep of [Math.PI / 2, Math.PI, Math.PI * 1.5]) {
			for (const dir of [1, -1]) {
				// Two turns the same way must not add up to a full circle, or the ribbon laps itself
				if (last.t === 'A' && dir === last.dir && last.sweep + sweep > Math.PI * 1.5) continue;
				// After a turn, turning back the other way makes the S-bends of the original
				const w = last.t === 'A' ? (dir !== last.dir ? 1.2 : 0.35) : 1;
				cands.push({ t: 'A', R: Math.random() < 0.67 ? R : R_WIDE, dir, sweep, w: w * (sweep === Math.PI ? 1.3 : 1) });
			}
		}
		const recent = [];
		const from = total - TAIL, to = total - R * 2.2;
		for (const s of segs) {
			if (s.u0 + s.len < from || s.u0 > to) continue;
			for (let u = Math.max(0, from - s.u0); u <= Math.min(s.len, to - s.u0); u += 40) recent.push(at(s, u, 0));
		}
		const ok = [], scored = [];
		const saved = { segs, end, total };
		for (const c of cands) {
			segs = []; end = Object.assign({}, saved.end); total = 0;
			add(Object.assign({}, c));
			const s = segs[0];
			let inside = true, near = Infinity;
			for (let f = 0.2; f <= 1.001; f += 0.2) {
				const [x, y] = at(s, s.len * f, 0);
				if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) { inside = false; break; }
				for (const p of recent) near = Math.min(near, Math.hypot(p[0] - x, p[1] - y));
			}
			if (near < R * 2.3) c.w *= 0.06;
			// Lean towards the right of the hero, behind the portrait, and away from the text on the left
			const across = (end.x - box.cx) / ((box.x1 - box.x0) / 2); // -1 at the left edge, 1 at the right
			c.w *= Math.max(0.1, 1 + RIGHT_BIAS * across);
			if (inside) ok.push(c);
			scored.push([Math.hypot(end.x - box.cx, end.y - box.cy), c]);
		}
		({ segs, end, total } = saved);
		let pick;
		if (ok.length) {
			let x = Math.random() * ok.reduce((a, c) => a + c.w, 0);
			pick = ok.find((c) => (x -= c.w) <= 0) || ok[0];
		} else {
			pick = scored.sort((a, b) => a[0] - b[0])[0][1];
		}
		delete pick.w;
		add(pick);
	}

	let view, color = '', t = 0, head = 0, last = 0, playing = !reduce.matches && !document.documentElement.hasAttribute('data-motion-paused'), onScreen = true, raf = 0;

	function layout() {
		// Reach up under the sticky header, to the top of the page
		wrap.style.top = `${-(hero.getBoundingClientRect().top + window.scrollY)}px`;
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const W = wrap.clientWidth, H = wrap.clientHeight;
		cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
		// Scale the Figma frame to cover the window (not the whole hero, which runs far below it on
		// phones), then shrink it on narrower screens so the turns stay tight: about 0.55 on a phone
		const fit = Math.max(W / FRAME_W, Math.min(H, window.innerHeight) / FRAME_H) * 0.92;
		const k = fit * Math.min(1, Math.max(0.55, W / 1100));
		const ox = (W - FRAME_W * k) / 2, oy = (H - FRAME_H * k) / 2;
		const pad = 60 / k;
		const box = { x0: -ox / k - pad, x1: (W - ox) / k + pad, y0: -oy / k - pad, y1: (H - oy) / k + pad };
		const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
		view = {
			dpr, W, H, k, ox, oy,
			grow: { x0: box.x0 + bw * 0.06, x1: box.x1 - bw * 0.06, y0: box.y0 + bh * 0.06, y1: box.y1 - bh * 0.06, cx: box.x0 + bw / 2, cy: box.y0 + bh / 2 },
		};
		readColor();
		render();
	}

	function readColor() {
		color = getComputedStyle(cv).color;
	}

	function stroke(i, a, b, alpha) {
		if (b <= a) return;
		const d = (i - (LINES - 1) / 2) * GAP;
		const { k, ox, oy } = view;
		ctx.globalAlpha = alpha;
		ctx.beginPath();
		let started = false;
		for (const s of segs) {
			if (s.u0 + s.len < a) continue;
			if (s.u0 > b) break;
			const u0 = Math.max(0, a - s.u0), u1 = Math.min(s.len, b - s.u0);
			const step = s.t === 'L' ? u1 - u0 : Math.max(2, (s.R - Math.abs(d)) * 0.06);
			for (let u = u0; ; u += step) {
				const uu = Math.min(u, u1);
				const [x, y] = at(s, uu, d);
				if (!started) { ctx.moveTo(ox + x * k, oy + y * k); started = true; } else ctx.lineTo(ox + x * k, oy + y * k);
				if (uu >= u1) break;
			}
		}
		ctx.stroke();
	}

	function render() {
		const { dpr, W, H } = view;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, H);
		ctx.strokeStyle = color;
		ctx.lineWidth = Math.max(1, view.k * 0.9);
		// Under reduced motion, before anything has played: the Figma shape, still, with uneven ends
		const still = reduce.matches && head === 0;
		const h = still ? SEED_LEN : head + 150;
		while (total < h + 400) grow(view.grow);
		const fade = TAIL * 0.3; // the last part of each tail fades out
		for (let i = 0; i < LINES; i++) {
			const hd = still ? h - [0, 60, 10, 110, 30, 0, 80, 20][i] : h - wob(leads[i], t);
			const tl = still ? 0 : hd - TAIL + wob(lags[i], t);
			const a = Math.max(starts[i], tl);
			// Opacity rises over the full fade length, so a newly started line is faint until it has grown
			const fEnd = Math.min(hd, a + fade);
			for (let s = 0; s < 8; s++) {
				stroke(i, a + (fEnd - a) * s / 8, a + (fEnd - a) * (s + 1) / 8 + 0.5, (fEnd - a) * (s + 0.5) / 8 / fade);
			}
			stroke(i, fEnd, hd, 1);
		}
		ctx.globalAlpha = 1;
		// forget segments every tail has passed
		while (segs.length > 2 && segs[0].u0 + segs[0].len < h - TAIL - 400) segs.shift();
	}

	function frame(now) {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;
		t += dt * RATE; // the lines' leads drift at the same pace
		head += dt * SPEED;
		render();
		schedule();
	}

	function schedule() {
		const run = playing && onScreen && !document.hidden;
		if (run && !raf) raf = requestAnimationFrame(frame);
		if (!run) { last = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
	}

	function setPlaying(p) {
		playing = p;
		schedule();
	}

	document.addEventListener('motionchange', (e) => setPlaying(!e.detail.paused && !reduce.matches));
	reduce.addEventListener('change', () => setPlaying(!reduce.matches && !document.documentElement.hasAttribute('data-motion-paused')));
	document.addEventListener('visibilitychange', schedule);
	new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; schedule(); }).observe(wrap);
	new ResizeObserver(layout).observe(wrap);
	// Follow the theme: the header toggle sets data-theme; otherwise the system setting
	new MutationObserver(() => { readColor(); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColor(); render(); });

	seed();
	layout();
	setPlaying(playing);
})();

// The header is clear over the lines while the page is at the top, and gets its tint back on scroll
(() => {
	const header = document.querySelector('.site-header');
	if (!header || !document.querySelector('[data-hero-lines]')) return;
	const update = () => header.classList.toggle('is-clear', window.scrollY < 8);
	update();
	window.addEventListener('scroll', update, { passive: true });
})();
