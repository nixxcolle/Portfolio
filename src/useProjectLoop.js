import { useEffect, useRef } from 'react';

export default function useProjectLoop(filter, selected) {
  const railRef = useRef(null);
  const move = useRef(null);
  const paused = useRef(false);
  useEffect(() => { paused.current = Boolean(selected); }, [selected]);

  useEffect(() => {
    const rail = railRef.current;
    const hover = matchMedia('(hover: hover)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    // Only the second set is in the tab order. The others fill the edges while scrolling.
    const count = rail.querySelectorAll('.modern-project-card:not([aria-hidden])').length;
    let step, cycle, frame, last, fraction = 0, hold = 0, touching = false;
    function measure() {
      cycle = rail.children[count].getBoundingClientRect().left - rail.children[0].getBoundingClientRect().left;
      step = motion.matches ? rail.children[0].offsetWidth + parseFloat(getComputedStyle(rail).columnGap) : cycle / count;
      rail.scrollLeft = motion.matches ? 0 : cycle;
    }
    function tick(now) {
      const dt = Math.min(now - last, 50);
      last = now;
      frame = requestAnimationFrame(tick);
      if (!cycle || touching || paused.current || now < hold || rail.matches(':has(:focus-visible)') || (hover.matches && rail.matches(':hover'))) return;
      // Preserve subpixel motion across frames even when scrollLeft rounds to pixels.
      const left = rail.scrollLeft + fraction + dt * .032;
      const next = cycle + (left % cycle);
      rail.scrollLeft = next;
      fraction = next - rail.scrollLeft;
    }
    const observer = new ResizeObserver(measure);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !motion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    function reset() {
      measure();
      visible.disconnect();
      cancelAnimationFrame(frame);
      visible.observe(rail);
    }
    function wait() { hold = performance.now() + 1400; }
    function start() { touching = true; }
    function stop() { touching = false; wait(); }
    move.current = direction => {
      wait();
      if (!motion.matches) rail.scrollLeft = cycle + rail.scrollLeft % cycle;
      rail.scrollBy({ left: step * direction, behavior: motion.matches ? 'instant' : 'smooth' });
    };
    observer.observe(rail);
    reset();
    motion.addEventListener('change', reset);
    rail.addEventListener('touchstart', start, { passive: true });
    rail.addEventListener('touchend', stop);
    rail.addEventListener('touchcancel', stop);
    rail.addEventListener('wheel', wait, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visible.disconnect();
      motion.removeEventListener('change', reset);
      rail.removeEventListener('touchstart', start);
      rail.removeEventListener('touchend', stop);
      rail.removeEventListener('touchcancel', stop);
      rail.removeEventListener('wheel', wait);
    };
  }, [filter]);
  return [railRef, direction => move.current(direction)];
}
