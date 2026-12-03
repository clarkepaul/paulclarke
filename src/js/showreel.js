// Showreel: cycles through the scenes of a [data-showreel] stage, with progress ticks, previous, pause and next.
// It plays on its own unless the visitor prefers reduced motion, and pauses when the tab is hidden.
// The caption is announced only when the visitor moves through the scenes, not while it plays.
(function () {
	var DURATION = 5000;
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	document.querySelectorAll('[data-showreel]').forEach(function (reel) {
		var scenes = Array.prototype.slice.call(reel.querySelectorAll('.showreel__scene'));
		var controls = reel.querySelector('.showreel__controls');
		var ticksWrap = reel.querySelector('.showreel__ticks');
		var caption = reel.querySelector('.showreel__caption');
		var toggle = reel.querySelector('[data-toggle]');
		var toggleLabel = reel.querySelector('[data-toggle-label]');
		if (!scenes.length || !controls) return;

		var current = 0;
		var playing = !reduceMotion;
		var timer = null;
		var remaining = DURATION;
		var startedAt = 0;

		reel.style.setProperty('--showreel-duration', DURATION + 'ms');

		var ticks = scenes.map(function (scene, index) {
			var tick = document.createElement('button');
			tick.type = 'button';
			tick.className = 'showreel__tick';
			tick.innerHTML = '<span></span><span class="visually-hidden">Show ' + scene.dataset.caption + '</span>';
			tick.addEventListener('click', function () {
				show(index, true);
			});
			ticksWrap.appendChild(tick);
			return tick;
		});

		function schedule() {
			clearTimeout(timer);
			startedAt = Date.now();
			timer = setTimeout(function () {
				show(current + 1, false);
			}, remaining);
		}

		function show(index, byVisitor) {
			current = (index + scenes.length) % scenes.length;
			scenes.forEach(function (scene, i) {
				var isCurrent = i === current;
				scene.classList.toggle('is-current', isCurrent);
				scene.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
			});
			ticks.forEach(function (tick, i) {
				tick.classList.toggle('is-done', i < current);
				tick.classList.remove('is-current');
				if (i === current) {
					void tick.offsetWidth; // restart the fill animation
					tick.classList.add('is-current');
					tick.setAttribute('aria-current', 'true');
				} else {
					tick.removeAttribute('aria-current');
				}
			});
			caption.setAttribute('aria-live', byVisitor ? 'polite' : 'off');
			caption.textContent = scenes[current].dataset.caption;
			remaining = DURATION;
			if (playing) schedule();
		}

		function setPlaying(play) {
			playing = play;
			reel.classList.toggle('is-playing', play);
			reel.classList.toggle('is-paused', !play);
			toggleLabel.textContent = play ? 'Pause showreel' : 'Play showreel';
			if (play) {
				schedule();
			} else {
				clearTimeout(timer);
				remaining = Math.max(300, remaining - (Date.now() - startedAt));
			}
		}

		reel.querySelectorAll('[data-step]').forEach(function (button) {
			button.addEventListener('click', function () {
				show(current + Number(button.dataset.step), true);
			});
		});
		toggle.addEventListener('click', function () {
			setPlaying(!playing);
		});
		document.addEventListener('visibilitychange', function () {
			if (document.hidden && playing) setPlaying(false);
		});

		controls.hidden = false;
		setPlaying(playing);
		show(0, false);
	});
})();
