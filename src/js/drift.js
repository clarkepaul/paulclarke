// Drift (Labs): a ribbon of parallel lines that grows across the screen in quarter, half and
// three-quarter turns and straight runs, after the shape in Paul's Figma file (the "Motion" frame
// in his Playground file) that the homepage hero lines also start from. With the pointer over it,
// the ribbon speeds towards it, runs past and loops back. The controls change speed, line count,
// spacing, turn size and trail length. The hero's own version is js/hero-lines.js.
(() => {
	const stage = document.querySelector('[data-drift]');
	if (!stage) return;
	const cv = stage.querySelector('canvas');
	const ctx = cv.getContext('2d');
	const $ = (name) => stage.querySelector(`[data-control="${name}"]`);
	const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

	// The Figma frame is 1096 by 664; its lines are 11.53 apart and its turns about 117 from centre
	const FRAME_W = 1096, FRAME_H = 664;
	const BASE_SPEED = 95; // frame units a second, at speed 1
	const opt = { speed: 2, lines: 8, gap: 11.53, turn: 1, trail: 1900, follow: true };

	// --- Geometry: one centre line of straights and turns; each line is offset from it ---
	const left = (a) => [Math.sin(a), -Math.cos(a)]; // left of a heading, in screen coordinates (y down)
	let segs, end, total, leads, lags, starts, R, R2;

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

	const wobble = (amp) => Array.from({ length: opt.lines }, () => ({
		w1: 0.05 + Math.random() * 0.12, w2: 0.13 + Math.random() * 0.2,
		p1: Math.random() * 6.28, p2: Math.random() * 6.28, amp: amp * (0.4 + Math.random() * 0.8),
	}));
	const wob = (o, t) => o.amp * (0.5 + 0.32 * Math.sin(o.w1 * t + o.p1) + 0.18 * Math.sin(o.w2 * t + o.p2));

	// Start again with the current settings, from the Figma shape
	function seed() {
		const half = (opt.lines - 1) / 2 * opt.gap;
		R = Math.max(117.2 * opt.turn, half + 24); // the inner line always keeps a little curve
		R2 = R * 1.098;
		segs = []; total = 0;
		end = { x: 313.6, y: 199.6 - R, a: 0 };
		add({ t: 'A', R, dir: -1, sweep: Math.PI });
		add({ t: 'A', R: R2, dir: 1, sweep: Math.PI * 1.5 });
		add({ t: 'A', R, dir: -1, sweep: Math.PI / 2 });
		add({ t: 'L', n: 320.4 });
		add({ t: 'A', R, dir: 1, sweep: Math.PI * 1.5 });
		add({ t: 'L', n: 273 });
		leads = wobble(150);
		lags = wobble(260);
		// The lines set off one by one, in a random order, each fading in
		const order = Array.from({ length: opt.lines }, (_, i) => i).sort(() => Math.random() - 0.5);
		starts = order.map((n) => n * 70 + Math.random() * 30);
		head = 0; t = 0; boost = 1; planned = null;
		// Under reduced motion it starts paused, showing the Figma shape drawn out
		if (reduce.matches) head = total - 170;
	}

	// --- Choosing the next piece ---
	function grow(box) {
		const last = segs[segs.length - 1];
		const aim = opt.follow ? cursor : null;
		const cands = [];
		if (last.t === 'A') {
			for (const n of [0.5, 1.5, 2.6, 3.6]) cands.push({ t: 'L', n: R * n * (0.7 + Math.random() * 0.6), w: 1.4 });
			if (aim) {
				// Straights that stop level with the pointer (ready to turn into it), reach it, or run just past it
				const p = (aim.x - end.x) * Math.cos(end.a) + (aim.y - end.y) * Math.sin(end.a);
				for (const n of [p - R, p, p + R * 0.6]) if (n > 20) cands.push({ t: 'L', n, w: 1 });
			}
		}
		// While following, only quarter and half turns, so it changes course quickly
		for (const sweep of aim ? [Math.PI / 2, Math.PI] : [Math.PI / 2, Math.PI, Math.PI * 1.5]) {
			for (const dir of [1, -1]) {
				// Two turns the same way must not add up to a full circle, or the ribbon laps itself
				if (last.t === 'A' && dir === last.dir && last.sweep + sweep > Math.PI * 1.5) continue;
				// After a turn, turning back the other way makes the S-bends of the original
				const w = last.t === 'A' ? (dir !== last.dir ? 1.2 : 0.35) : 1;
				cands.push({ t: 'A', R: Math.random() < 0.67 ? R : R2, dir, sweep, w: w * (sweep === Math.PI ? 1.3 : 1) });
			}
		}
		// The trail still showing, minus the newest stretch, so new growth can keep clear of it
		const recent = [];
		const from = total - opt.trail, to = total - R * 2.2;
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
			let inside = true, near = Infinity, toAim = Infinity;
			for (let f = 0.1; f <= 1.001; f += 0.1) {
				const [x, y] = at(s, s.len * f, 0);
				if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) { inside = false; break; }
				for (const p of recent) near = Math.min(near, Math.hypot(p[0] - x, p[1] - y));
				if (aim) toAim = Math.min(toAim, Math.hypot(aim.x - x, aim.y - y));
			}
			c.toAim = toAim;
			if (!aim && near < R * 2.3) c.w *= 0.06;
			if (inside) ok.push(c);
			scored.push([Math.hypot(end.x - box.cx, end.y - box.cy), c]);
		}
		({ segs, end, total } = saved);
		if (aim && ok.length) {
			// Towards the pointer, almost greedily: the piece that passes closest usually wins. Judging by
			// the closest point rather than the end lets the ribbon run through and past, then loop back.
			const best = Math.min(...ok.map((c) => c.toAim));
			for (const c of ok) c.w = Math.exp(-3.5 * (c.toAim - best) / R);
		}
		let pick;
		if (ok.length) {
			let x = Math.random() * ok.reduce((a, c) => a + c.w, 0);
			pick = ok.find((c) => (x -= c.w) <= 0) || ok[0];
		} else {
			pick = scored.sort((a, b) => a[0] - b[0])[0][1];
		}
		delete pick.w; delete pick.toAim;
		add(pick);
	}

	// When the pointer moves, drop the path planned beyond the growing ends and cut the piece they are
	// on short (a straight where they are, a turn at the next quarter), so the ribbon turns at once
	function replan(h) {
		while (segs.length > 1 && segs[segs.length - 1].u0 > h) {
			const s = segs.pop();
			end = { x: s.x, y: s.y, a: s.a }; total = s.u0;
		}
		const s = segs[segs.length - 1];
		if (!s || s.u0 + s.len <= h) return;
		const cut = s.t === 'L'
			? { t: 'L', n: Math.max(1, h - s.u0 + 2) }
			: { t: 'A', R: s.R, dir: s.dir, sweep: Math.min(s.sweep, Math.max(1, Math.ceil((h - s.u0) / s.R / (Math.PI / 2))) * (Math.PI / 2)) };
		if (cut.n === s.n && cut.sweep === s.sweep) return;
		segs.pop();
		end = { x: s.x, y: s.y, a: s.a }; total = s.u0;
		add(cut);
	}

	// --- Drawing ---
	let view, color = '', t = 0, head = 0, last = 0, boost = 1, raf = 0;
	let playing = !reduce.matches, onScreen = true, cursor = null, planned = null;

	// The stage fills the window under the header, which wraps onto more lines on small screens
	const header = document.querySelector('.site-header');
	function fitStage() {
		if (header) stage.style.height = `calc(100svh - ${header.offsetHeight}px)`;
	}

	function layout() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const W = cv.clientWidth, H = cv.clientHeight;
		cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
		const k = Math.max(W / FRAME_W, H / FRAME_H) * 0.92;
		const ox = (W - FRAME_W * k) / 2, oy = (H - FRAME_H * k) / 2;
		const pad = 60 / k;
		const box = { x0: -ox / k - pad, x1: (W - ox) / k + pad, y0: -oy / k - pad, y1: (H - oy) / k + pad };
		const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
		view = {
			dpr, W, H, k, ox, oy,
			grow: { x0: box.x0 + bw * 0.06, x1: box.x1 - bw * 0.06, y0: box.y0 + bh * 0.06, y1: box.y1 - bh * 0.06, cx: box.x0 + bw / 2, cy: box.y0 + bh / 2 },
		};
		color = getComputedStyle(cv).color;
		render();
	}

	function stroke(i, a, b, alpha) {
		if (b <= a) return;
		const d = (i - (opt.lines - 1) / 2) * opt.gap;
		const { k, ox, oy } = view;
		ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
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
		const h = head + 150;
		while (total < h + 120) grow(view.grow);
		const fade = opt.trail * 0.3;
		for (let i = 0; i < opt.lines; i++) {
			const hd = h - wob(leads[i], t);
			const tl = hd - opt.trail + wob(lags[i], t);
			const a = Math.max(starts[i], tl);
			const fEnd = Math.min(hd, a + fade);
			for (let s = 0; s < 8; s++) {
				stroke(i, a + (fEnd - a) * s / 8, a + (fEnd - a) * (s + 1) / 8 + 0.5, (fEnd - a) * (s + 0.5) / 8 / fade);
			}
			stroke(i, fEnd, hd, 1);
		}
		ctx.globalAlpha = 1;
		while (segs.length > 2 && segs[0].u0 + segs[0].len < h - opt.trail - 400) segs.shift();
	}

	// Where the growing end of the centre line is now
	function headPoint(u) {
		for (let i = segs.length - 1; i >= 0; i--) {
			if (segs[i].u0 <= u) return at(segs[i], Math.min(segs[i].len, u - segs[i].u0), 0);
		}
		return null;
	}

	// While chasing the pointer it speeds up, to two and a half times when the pointer is far away,
	// and eases back to its normal pace as it arrives
	function chaseBoost(dt) {
		let target = 1;
		if (opt.follow && cursor) {
			const p = headPoint(head + 150);
			if (p) target = 1 + 1.5 * Math.max(0, Math.min(1, (Math.hypot(cursor.x - p[0], cursor.y - p[1]) - R) / (R * 3)));
		}
		boost += (target - boost) * Math.min(1, dt * 2.5);
		return boost;
	}

	function frame(now) {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;
		const b = chaseBoost(dt);
		t += dt * opt.speed;
		head += dt * BASE_SPEED * opt.speed * b;
		render();
		schedule();
	}

	function schedule() {
		const run = playing && onScreen && !document.hidden;
		if (run && !raf) raf = requestAnimationFrame(frame);
		if (!run) { last = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
	}

	// --- Controls ---
	const playBtn = $('play');
	function setPlaying(p) {
		playing = p;
		playBtn.textContent = p ? 'Pause' : 'Play';
		schedule();
	}
	playBtn.addEventListener('click', () => setPlaying(!playing));
	$('restart').addEventListener('click', () => { seed(); render(); if (!reduce.matches) setPlaying(true); });

	// Sliders show their value beside them; the ones that change the shape start the ribbon again
	const sliders = {
		speed: { fmt: (v) => `${v}×`, restart: false },
		lines: { fmt: (v) => `${v}`, restart: true },
		gap: { fmt: (v) => `${Math.round(v)}`, restart: true },
		turn: { fmt: (v) => `${v}×`, restart: true },
		trail: { fmt: (v) => `${Math.round(v / 100) / 10}k`, restart: false },
	};
	for (const [name, s] of Object.entries(sliders)) {
		const input = $(name);
		const out = stage.querySelector(`[data-value="${name}"]`);
		input.value = opt[name];
		out.textContent = s.fmt(opt[name]);
		input.addEventListener('input', () => {
			opt[name] = +input.value;
			out.textContent = s.fmt(opt[name]);
			if (s.restart) seed();
			render();
		});
	}
	$('follow').checked = opt.follow;
	$('follow').addEventListener('change', (e) => { opt.follow = e.target.checked; planned = null; });

	// The pointer, in frame units, while it is over the stage (not touch: on a phone it just wanders)
	cv.addEventListener('pointermove', (e) => {
		if (e.pointerType === 'touch') return;
		const r = cv.getBoundingClientRect();
		cursor = { x: (e.clientX - r.left - view.ox) / view.k, y: (e.clientY - r.top - view.oy) / view.k };
		if (opt.follow && (!planned || Math.hypot(cursor.x - planned.x, cursor.y - planned.y) > 80)) {
			planned = cursor;
			replan(head + 150);
		}
	});
	cv.addEventListener('pointerleave', () => { cursor = null; planned = null; });

	reduce.addEventListener('change', () => setPlaying(!reduce.matches));
	document.addEventListener('visibilitychange', schedule);
	new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; schedule(); }).observe(cv);
	new ResizeObserver(layout).observe(cv);
	if (header) new ResizeObserver(fitStage).observe(header);
	// Follow the theme: the header toggle sets data-theme; otherwise the system setting
	const recolor = () => { color = getComputedStyle(cv).color; render(); };
	new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);

	fitStage();
	seed();
	layout();
	setPlaying(playing);
	stage.classList.add('is-ready');
})();
