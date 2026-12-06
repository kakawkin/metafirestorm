(function () {
  const canvas = document.getElementById('ember-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const particles = [];
  const count = 35;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.5 + 0.8,
      speedY: Math.random() * 0.7 + 0.25,
      speedX: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.8 + 0.25,
      decay: Math.random() * 0.003 + 0.0015,
      color: Math.random() > 0.35 ? '255, 220, 120' : '255, 180, 80',
    });
  }

  function animate() {
    if (document.hidden) {
      requestAnimationFrame(animate);
      return;
    }

    ctx.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      particle.y -= particle.speedY;
      particle.x += particle.speedX;
      particle.opacity -= particle.decay;

      if (particle.y < 0 || particle.opacity <= 0) {
        particle.y = height + 10;
        particle.x = Math.random() * width;
        particle.opacity = Math.random() * 0.8 + 0.25;
      }

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${particle.color}, ${particle.opacity})`;
      ctx.shadowBlur = 12;
      ctx.shadowColor = `rgba(${particle.color}, 0.9)`;
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  animate();
})();
