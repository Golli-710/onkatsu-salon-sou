(() => {
  document.querySelectorAll('.spine-slider').forEach(root => {
    const slides = [...root.querySelectorAll('.spine-slide')];
    const dots = [...root.querySelectorAll('[data-slide]')];
    const play = root.querySelector('[data-play]');
    const frame = root.querySelector('.spine-frame');
    const caption = root.querySelector('.spine-caption');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, stopped = motion.matches, timer, start, swiped = false;
    const schedule = () => {
      clearTimeout(timer);
      if (!stopped && !document.hidden && !(matchMedia('(hover: hover)').matches && root.matches(':hover')) && !root.contains(document.activeElement)) timer = setTimeout(() => show(index + 1), 5000);
    };
    const show = next => {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== index; });
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
      caption.hidden = index === slides.length - 1;
      schedule();
    };
    root.querySelector('.spine-controls').hidden = false;
    const updatePlay = () => {
      play.textContent = stopped ? '▶' : 'Ⅱ';
      play.title = stopped ? '自動再生を再開' : '自動再生を停止';
      play.setAttribute('aria-label', stopped ? '自動再生を再開' : '自動再生を停止');
    };
    play.addEventListener('click', () => { stopped = !stopped; updatePlay(); schedule(); });
    root.querySelector('[data-prev]').addEventListener('click', () => show(index - 1));
    root.querySelector('[data-next]').addEventListener('click', () => show(index + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
    root.addEventListener('mouseenter', () => clearTimeout(timer));
    root.addEventListener('mouseleave', schedule);
    root.addEventListener('focusin', () => clearTimeout(timer));
    root.addEventListener('focusout', () => setTimeout(schedule, 0));
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => { stopped = motion.matches; updatePlay(); schedule(); });
    frame.addEventListener('dragstart', e => e.preventDefault());
    frame.addEventListener('pointerdown', e => { start = {x:e.clientX,y:e.clientY}; swiped = false; clearTimeout(timer); });
    frame.addEventListener('pointerup', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(index + (dx < 0 ? 1 : -1)); }
      else schedule();
    });
    frame.addEventListener('pointercancel', () => { start = null; schedule(); });
    frame.addEventListener('click', e => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
    updatePlay(); schedule();
  });
})();
