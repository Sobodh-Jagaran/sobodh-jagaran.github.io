import { el } from './dom.js';

const REACH = 150;
const SPEED = 0.35;
const AREA_PER_POINT = 16000;
const MAX_POINTS = 90;

export const network = () => {
  const canvas = el('canvas', { class: 'network', 'aria-hidden': 'true' });
  const context = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let points = [];
  let width = 0;
  let height = 0;
  let attached = false;

  const draw = () => {
    context.clearRect(0, 0, width, height);
    points.forEach((point, index) => {
      points.slice(index + 1).forEach((other) => {
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance > REACH) return;
        context.strokeStyle = `rgba(96,165,250,${0.4 * (1 - distance / REACH)})`;
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      });
      context.fillStyle = 'rgba(96,165,250,.7)';
      context.beginPath();
      context.arc(point.x, point.y, 2.2, 0, Math.PI * 2);
      context.fill();
    });
  };

  const resize = () => {
    if (!canvas.clientWidth) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(MAX_POINTS, Math.round((width * height) / AREA_PER_POINT));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      dx: (Math.random() - 0.5) * SPEED,
      dy: (Math.random() - 0.5) * SPEED,
    }));
    draw();
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const frame = () => {
    if (canvas.isConnected) {
      attached = true;
      const box = canvas.getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight) {
        points.forEach((point) => {
          point.x += point.dx;
          point.y += point.dy;
          if (point.x < 0 || point.x > width) point.dx *= -1;
          if (point.y < 0 || point.y > height) point.dy *= -1;
        });
        draw();
      }
    } else if (attached) {
      observer.disconnect();
      return;
    }
    window.requestAnimationFrame(frame);
  };

  if (!still) window.requestAnimationFrame(frame);
  return canvas;
};
