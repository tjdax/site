(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const art = document.querySelector('.hero-art');
  const image = art.querySelector('img');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  let frame, start, x, y;

  function stopWave() {
    cancelAnimationFrame(frame);
    canvas.remove();
  }

  function drawWave(now) {
    const t = Math.max(0, (now - start) / 1150);
    if (t >= 1) return stopWave();
    const { width, height } = canvas;
    const radius = width * t;
    const amplitude = .11 * (1 - t);
    ctx.drawImage(image, 0, 0, width, height);

    // Refract the ribbon in concentric bands, sampling the original each frame.
    for (let i = 0; i <= 20; i++) {
      const r = radius - i * width * .013;
      if (r <= 0) break;
      const delta = amplitude * Math.sin(i * Math.PI / 5) * Math.sin(i * Math.PI / 20);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.clip();
      ctx.drawImage(image, -x * delta, -y * delta, width * (1 + delta), height * (1 + delta));
      ctx.restore();
    }
    const glow = ctx.createRadialGradient(x, y, Math.max(0, radius - width * .16), x, y, radius + 1);
    glow.addColorStop(0, 'transparent');
    glow.addColorStop(.55, `rgba(85, 121, 255, ${.2 * (1 - t)})`);
    glow.addColorStop(.8, `rgba(255, 255, 255, ${.45 * (1 - t)})`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    frame = requestAnimationFrame(drawWave);
  }

  function ripple(event) {
    if (!ctx || reduced.matches || !image.naturalWidth || !root.classList.contains('theme-studio')) return;
    const rect = art.getBoundingClientRect();
    const now = performance.now();
    if (canvas.isConnected && now - start < 420) return;
    canvas.width = Math.min(900, Math.round(rect.width * devicePixelRatio));
    canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
    x = (event.clientX - rect.left) * canvas.width / rect.width;
    y = (event.clientY - rect.top) * canvas.height / rect.height;
    start = now;
    cancelAnimationFrame(frame);
    drawWave(now);
    art.append(canvas);
  }
  art.addEventListener('pointerenter', ripple);
  art.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') ripple(event);
  });
  art.addEventListener('pointerdown', ripple);
  reduced.addEventListener('change', stopWave);
  document.addEventListener('tjdax:theme', stopWave);

  // Older browsers get a single entrance instead of a scroll-linked timeline.
  if (!CSS.supports('animation-timeline: view()') && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.projects section').forEach(section => observer.observe(section));
  }
})();
