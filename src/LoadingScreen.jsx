import { useEffect } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen({ onFinish }) {
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) {
      onFinish();
      return;
    }
    // Also release the overlay if browser settings suppress CSS animations.
    const fallback = setTimeout(onFinish, 900);
    motion.addEventListener('change', onFinish);
    return () => {
      clearTimeout(fallback);
      motion.removeEventListener('change', onFinish);
    };
  }, [onFinish]);

  return (
    <div className="loading-screen" role="status" onAnimationEnd={event => {
      if (event.target === event.currentTarget) onFinish();
    }}>
      <div className="intro-lockup">
        <svg className="intro-mark" viewBox="0 0 160 120" aria-hidden="true">
          <ellipse cx="80" cy="60" rx="76" ry="30" transform="rotate(-24 80 60)" />
          <ellipse cx="80" cy="60" rx="55" ry="55" strokeDasharray="2 6" />
          <rect x="47" y="27" width="66" height="66" rx="19" />
          <path d="M63 49l12 11-12 11m17 0h16" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path className="intro-star" d="M126 13q1 12 13 13-12 1-13 13-1-12-13-13 12-1 13-13Z" />
          <circle cx="26" cy="98" r="4" />
        </svg>
        <p className="intro-kicker">WELCOME TO MY</p>
        <p className="intro-heading">Portfolio <em>Website</em></p>
        <div className="intro-track" aria-hidden="true" />
        <p className="intro-domain">risajunetenoria.com</p>
      </div>
    </div>
  );
}
