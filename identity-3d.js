/* A lightweight CSS 3D pass with a canvas strap and spring-based drag. */
(() => {
  'use strict';
  const stage = document.querySelector('[data-ig-identity]');
  if (!stage) return;
  const pass = stage.querySelector('.ig-identity-pass');
  const canvas = stage.querySelector('.ig-identity-cord');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;
  let width = 0, height = 0, top = 0, frame = 0, previous = 0;
  let drag = null, suppressClick = false;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function render() {
    const roll = reduced.matches ? 0 : clamp(x * -.18, -22, 22) - 4;
    const yaw = reduced.matches ? 0 : clamp(x * .24, -26, 26) - 9;
    pass.style.transform = `translate3d(${x}px,${y}px,0) translateX(-50%) rotateZ(${roll}deg) rotateY(${yaw}deg)`;
    ctx.clearRect(0, 0, width, height);
    const start = width / 2;
    const endX = start + x, endY = top + y + 1;
    // The strap follows the same attachment point as the card's clip.
    const bend = reduced.matches ? 0 : clamp(vx * .65, -12, 12);
    function strap(offset, thickness, colour) {
      ctx.beginPath();
      ctx.moveTo(start + offset, -12);
      ctx.bezierCurveTo(start + offset + x * .10, endY * .30, endX + offset - x * .38 + bend, endY * .72, endX + offset, endY);
      ctx.lineWidth = thickness;
      ctx.strokeStyle = colour;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    strap(2, 21, 'rgba(58,20,35,.15)');
    strap(0, 17, '#800326');
    strap(-1, 13, '#ad0034');
    strap(-5, 2, '#de5476');
    strap(5, 1.5, '#690721');
  }

  function tick(now) {
    frame = 0;
    const dt = previous ? Math.min((now - previous) / 16.667, 1.5) : 1;
    previous = now;
    if (reduced.matches) {
      x = tx; y = ty; vx = 0; vy = 0;
    } else {
      vx = (vx + (tx - x) * .095 * dt) * Math.pow(.78, dt);
      vy = (vy + (ty - y) * .095 * dt) * Math.pow(.78, dt);
      x += vx * dt;
      y += vy * dt;
    }
    if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) < .22) {
      x = tx; y = ty; vx = 0; vy = 0; previous = 0;
      render();
      return;
    }
    render();
    frame = requestAnimationFrame(tick);
  }
  function animate() {
    if (!frame) { previous = 0; frame = requestAnimationFrame(tick); }
  }
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    top = pass.offsetTop;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const limit = Math.max(0, (width - pass.offsetWidth) / 2 - 18);
    tx = clamp(tx, -limit, limit); x = clamp(x, -limit, limit);
    render();
  }
  function flip() {
    const reversed = pass.classList.toggle('is-reversed');
    pass.setAttribute('aria-pressed', String(reversed));
    pass.setAttribute('aria-label', reversed ? 'Show front of the Innovate Generation creative pass' : 'Turn over the Innovate Generation creative pass');
  }

  pass.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: x, startY: y, moved: false };
    suppressClick = false;
    pass.setPointerCapture(event.pointerId);
    pass.classList.add('is-dragging');
  });
  pass.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    const limit = Math.max(0, (width - pass.offsetWidth) / 2 - 18);
    tx = clamp(drag.startX + dx, -limit, limit);
    ty = clamp(drag.startY + dy, -45, 14);
    animate();
  });
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    suppressClick = drag.moved || event.type !== 'pointerup';
    drag = null;
    pass.classList.remove('is-dragging');
    if (pass.hasPointerCapture(event.pointerId)) pass.releasePointerCapture(event.pointerId);
    tx = 0; ty = 0;
    animate();
  }
  pass.addEventListener('pointerup', release);
  pass.addEventListener('pointercancel', release);
  pass.addEventListener('lostpointercapture', release);
  pass.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) { suppressClick = false; return; }
    suppressClick = false;
    flip();
  });
  stage.classList.add('is-enhanced');
  pass.disabled = false;
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize, { passive: true });
  if (!reduced.matches) { x = Math.min(26, (width - pass.offsetWidth) / 2 - 18); animate(); }
})();
