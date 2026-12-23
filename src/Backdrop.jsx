import { memo, useEffect, useRef } from 'react';
import './Backdrop.css';

function Backdrop() {
  const stage = useRef(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    const layer = stage.current;
    let x = 0, y = 0, frame = 0;

    function paint() {
      frame = 0;
      // Bounded drift keeps the objects in the margins even on long pages.
      const depth = Math.sin(window.scrollY / 480);
      layer.style.setProperty('--dx', x * 22 + 'px');
      layer.style.setProperty('--dy', y * 16 - depth * 36 + 'px');
      layer.style.setProperty('--tilt', x * 14 + depth * 18 + 'deg');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function follow(event) {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX / innerWidth * 2 - 1;
      y = event.clientY / innerHeight * 2 - 1;
      schedule();
    }
    function center() {
      x = y = 0;
      schedule();
    }
    function disconnect() {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', center);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function configure() {
      disconnect();
      if (motion.matches) {
        layer.removeAttribute('style');
        return;
      }
      center();
      window.addEventListener('scroll', schedule, { passive: true });
      if (mouse.matches) {
        window.addEventListener('pointermove', follow, { passive: true });
        document.documentElement.addEventListener('pointerleave', center);
      }
    }
    configure();
    motion.addEventListener('change', configure);
    mouse.addEventListener('change', configure);
    return () => {
      disconnect();
      motion.removeEventListener('change', configure);
      mouse.removeEventListener('change', configure);
    };
  }, []);

  return (
    <div className="ambient-backdrop-system" aria-hidden="true" ref={stage}>
      <div className="cyber-tech-grid" />
      <div className="stardust" />
      <div className="orbit-field">
        <div className="orbital">
          {[0, 60, 120].map(angle => (
            <span key={angle} style={{ transform: 'rotateZ(' + angle + 'deg) rotateX(64deg)' }} />
          ))}
        </div>
      </div>
      <div className="coil-field">
        <div className="coil">
          {Array.from({ length: 32 }, (_, i) => (
            <span key={i} style={{ transform: 'rotateY(' + i * 11.25 + 'deg) translateX(115%)' }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(Backdrop);
