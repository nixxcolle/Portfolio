import { useEffect, useRef, useState } from 'react';

const lanes = [
  [
    ['hardware-chip-outline', 'Logic Circuits'],
    ['code-outline', 'C / C++'],
    ['logo-javascript', 'JavaScript'],
    ['logo-react', 'React.js'],
  ],
  [
    ['logo-firebase', 'Firebase'],
    ['server-outline', 'Supabase'],
    ['phone-portrait-outline', 'Android & Java'],
    ['git-merge-outline', 'Git & GitHub'],
  ],
];

export default function TechMarquee() {
  const [showStatic, setShowStatic] = useState(false);
  const [inView, setInView] = useState(false);
  const marqueeRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(marqueeRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="tech-marquee reveal-on-scroll"
      ref={marqueeRef}
      data-in-view={inView}
      data-static={showStatic}
    >
      <div className="tech-marquee-header">
        <span className="marquee-tag">CORE TECH</span>
        <button
          type="button"
          className="motion-control"
          aria-label="Pause technology animation"
          aria-pressed={showStatic}
          aria-controls="core-tech-lanes"
          onClick={() => setShowStatic((previous) => !previous)}
        >
          <ion-icon name={showStatic ? 'play-outline' : 'pause-outline'} aria-hidden="true"></ion-icon>
        </button>
      </div>
      <div className="tech-lanes" id="core-tech-lanes">
        {lanes.map((lane) => (
          <div className="tech-lane" key={lane[0][1]}>
            <div className="tech-track">
              {Array.from({ length: 6 }, (_, index) => (
                <ul
                  className={`tech-cycle${index ? ' tech-cycle-copy' : ''}`}
                  key={index}
                  aria-hidden={index > 0 || undefined}
                >
                  {lane.map(([icon, label]) => (
                    <li className="tech-pill" key={label}>
                      <ion-icon name={icon} aria-hidden="true"></ion-icon>
                      {label}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
