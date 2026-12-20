import React, { useEffect, useRef, useState, useCallback } from 'react';
import './index.css';
import LoadingScreen from './LoadingScreen';
import TechMarquee from './TechMarquee';

// Base URL from vite.config.js (e.g. '/Portfolio/'). Used so images and files
// work both locally and on GitHub Pages.
const BASE = import.meta.env.BASE_URL;

const NAV_SECTIONS = [
  { id: 'home', label: 'Home', icon: 'home-outline' },
  { id: 'skills', label: 'Core Tech', icon: 'hardware-chip-outline' },
  { id: 'projects', label: 'Projects', icon: 'layers-outline' },
  { id: 'academic', label: 'Academic', icon: 'school-outline' },
  { id: 'achievements', label: 'Achievements', icon: 'medal-outline' },
  { id: 'contact', label: 'Contact', icon: 'chatbubble-ellipses-outline' }
];

function App() {
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [projectFilter, setProjectFilter] = useState('all');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [catalogEdges, setCatalogEdges] = useState({ start: true, end: true });

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState({
    submitting: false,
    submitted: false,
    error: null
  });

  const elementsRef = useRef([]);
  const modalRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const projectRailRef = useRef(null);

  useEffect(() => {
    const rail = projectRailRef.current;
    rail.scrollTo({ left: 0, behavior: 'instant' });

    const updateEdges = () => {
      const start = rail.scrollLeft < 2;
      const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
      setCatalogEdges((previous) => (
        previous.start === start && previous.end === end ? previous : { start, end }
      ));
    };

    const observer = new ResizeObserver(updateEdges);
    observer.observe(rail);
    rail.addEventListener('scroll', updateEdges, { passive: true });
    updateEdges();

    return () => {
      observer.disconnect();
      rail.removeEventListener('scroll', updateEdges);
    };
  }, [projectFilter]);

  const moveCatalog = (direction) => {
    const rail = projectRailRef.current;
    const [first, second] = rail.children;
    if (!second || (direction < 0 ? catalogEdges.start : catalogEdges.end)) return;

    const step = second.offsetLeft - first.offsetLeft;
    rail.scrollBy({
      left: direction * step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  // Scroll listener for sticky header, scroll-to-top button, and reading progress bar
  useEffect(() => {
    const initialSection = document.getElementById(window.location.hash.slice(1));
    initialSection?.scrollIntoView({ behavior: 'instant' });

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setHeaderScrolled(scrollY > 40);
      setShowScrollTop(scrollY > 400);

      const winHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const totalScrollable = docHeight - winHeight;
      if (totalScrollable > 0) {
        const progress = (scrollY / totalScrollable) * 100;
        setScrollProgress(Math.min(100, Math.max(0, progress)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // ScrollSpy observer to update active section in sticky nav
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
      }
    );

    NAV_SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      sectionObserver.disconnect();
    };
  }, []);

  // Scroll reveal observer for content sections and project cards
  useEffect(() => {
    if (isLoading) return;

    let revealObserver;
    // Observe after layout without hiding content while JavaScript initializes.
    const timer = setTimeout(() => {
      setIsLoaded(true);

      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0,
          rootMargin: '0px 0px -6% 0px'
        }
      );

      const targets = document.querySelectorAll(
        '.reveal-on-scroll, .section-header-modern, .achievement-card, .timeline-node, .modern-contact-card, .academic-degree-banner'
      );

      targets.forEach((el) => {
        if (!el.classList.contains('revealed')) {
          revealObserver.observe(el);
        }
      });
    }, 60);

    return () => {
      clearTimeout(timer);
      revealObserver?.disconnect();
    };
  }, [isLoading]);

  // Keep keyboard focus inside project details, then return to the opener.
  useEffect(() => {
    if (!selectedProject) return;
    const opener = document.activeElement;
    const modal = modalRef.current;
    const background = document.querySelectorAll('.header, main, .footer-modern, .scroll-to-top-btn');
    background.forEach((element) => { element.inert = true; });
    modal?.querySelector('.modal-close-btn')?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedProject(null);
      }
      if (e.key === 'Tab' && modal) {
        const controls = modal.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex="0"]');
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      background.forEach((element) => { element.inert = false; });
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [selectedProject]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    if (selectedProject || mobileMenuOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [selectedProject, mobileMenuOpen]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
        mobileToggleRef.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1000px)');
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [mobileMenuOpen]);

  const handleLoadingFinish = useCallback(() => {
    setIsLoading(false);
  }, []);

  const addToRefs = (el) => {
    if (el && !elementsRef.current.includes(el)) {
      elementsRef.current.push(el);
    }
  };

  const handleNavClick = (e, targetId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      const hash = '#' + targetId;
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      const navOffset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) + 24;
      const elementPosition = targetEl.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
      setActiveSection(targetId);
      if (mobileMenuOpen || e.detail === 0) {
        targetEl.tabIndex = -1;
        targetEl.focus({ preventScroll: true });
      }
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('risajune.tenoria@ssu.edu.ph');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setFormStatus({ submitting: true, submitted: false, error: null });

    // Simulate async submission with high responsiveness
    setTimeout(() => {
      setFormStatus({ submitting: false, submitted: true, error: null });
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => {
        setFormStatus((prev) => ({ ...prev, submitted: false }));
      }, 6000);
    }, 800);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  };

  // Projects data
  const projectsData = [
    {
      id: 'shield',
      title: 'SHIELD',
      subtitle: 'Smart Home Integration for Digital Security',
      category: 'iot',
      tagText: 'SMART SECURITY & IOT',
      status: 'PROTOTYPE VERIFIED',
      desc: 'An integrated IoT home automation & security platform enabling property owners to monitor multi-sensor telemetry, receive real-time intrusion alerts, and control actuators remotely.',
      longDesc: 'SHIELD was engineered to address real-world home security vulnerabilities through interconnected microcontrollers, cloud event triggers, and an intuitive mobile dashboard. Built with Flutter for cross-platform agility and Google Firebase for sub-second telemetry delivery, the system integrates motion detectors, ultrasonic range sensors, and relay-driven door lock actuators. Sensor nodes push live state changes to the cloud, allowing the mobile client to dispatch immediate push notifications and provide remote manual overrides.',
      highlights: [
        'Multi-sensor IoT ecosystem with instant intrusion telemetry',
        'Firebase cloud synchronization with sub-second alert triggers',
        'Cross-platform Flutter mobile UI for remote actuator control'
      ],
      architecture: 'ESP32 / Arduino Microcontroller → MQTT / Firebase Telemetry → Flutter Mobile Dashboard',
      tech: ['FLUTTER', 'FIREBASE', 'DART', 'ESP32', 'C++', 'IOT SENSORS'],
      github: 'https://github.com/CoDeX-Ray/SHIELD',
      featured: true,
      color: '#132822',
      image: BASE + 'images/shield.png'
    },
    {
      id: 'dalak8',
      title: 'DaLak8',
      subtitle: 'RSCENE 2025 Hackathon Finalist Android App',
      category: 'mobile',
      tagText: 'RSCENE 2025 HACKATHON FINALIST',
      status: 'HACKATHON FINALIST',
      desc: 'Native Android mobile application engineered for the RSCENE 2025 Hackathon. Features robust Firebase cloud authentication, live Google Maps geolocation mapping, and persistent local SQLite caching.',
      longDesc: 'Developed under high-pressure competitive hackathon constraints, DaLak8 solved rapid emergency response and navigation challenges by delivering a native Android application with zero lag. Incorporating Google Maps SDK with custom map markers, users can visualize routes, pin crucial community checkpoints, and sync emergency telemetry. Authentication and cloud data are synchronized with Google Firebase Firestore, backed by local SQLite cursors for offline reliability in low-connectivity areas.',
      highlights: [
        'Engineered & pitched live under strict 48-hour hackathon deadlines',
        'Integrated Google Maps API with route visualization & geolocation',
        'Hybrid cloud Firebase Firestore + SQLite offline-first architecture'
      ],
      architecture: 'Native Android Java → Google Maps SDK → Firebase Auth/Firestore ↔ SQLite Local Cache',
      tech: ['JAVA', 'ANDROID STUDIO', 'FIREBASE', 'MAPS API', 'SQLITE', 'XML'],
      github: 'https://github.com/CoDeX-Ray/DaLak8',
      featured: true,
      color: '#2a1a1f',
      image: BASE + 'images/dalak8.png'
    }
  ];

  const filteredProjects = projectFilter === 'all'
    ? projectsData
    : projectsData.filter((p) => p.category === projectFilter);

  return (
    <div className="portfolio-app">
      {/* Dynamic Reading / Scroll Progress Bar */}
      <div
        className="scroll-progress-line"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      ></div>

      {isLoading && <LoadingScreen onFinish={handleLoadingFinish} />}

      {/* Multi-layered Custom Backdrop System */}
      <div className="ambient-backdrop-system" aria-hidden="true">
        <div className="mesh-glow mesh-1"></div>
        <div className="mesh-glow mesh-2"></div>
        <div className="mesh-glow mesh-3"></div>
        <div className="mesh-glow mesh-4"></div>
        <div className="mesh-glow mesh-5"></div>
        <div className="cursor-spotlight-glow"></div>
        <div className="cyber-tech-grid"></div>

        {/* Floating Cyber Geometric Shapes & Code Tokens */}
        <div className="floating-shapes-layer">
          <div className="floating-shape shape-cross cross-1"></div>
          <div className="floating-shape shape-cross cross-2"></div>
          <div className="floating-shape shape-cross cross-3"></div>
          <div className="floating-shape shape-diamond diamond-1"></div>
          <div className="floating-shape shape-diamond diamond-2"></div>
          <div className="floating-shape shape-ring ring-1"></div>
          <div className="floating-shape shape-ring ring-2"></div>
          <div className="floating-shape shape-token token-1">&lt;CpE /&gt;</div>
          <div className="floating-shape shape-token token-2">01001001</div>
          <div className="floating-shape shape-token token-3">&#123; logic: 1 &#125;</div>
        </div>

        <div className="floating-icons-layer">
          <div className="float-container float-1"><ion-icon name="hardware-chip-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-2"><ion-icon name="code-slash-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-3"><ion-icon name="terminal-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-4"><ion-icon name="git-branch-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-5"><ion-icon name="layers-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-6"><ion-icon name="radio-button-on-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-7"><ion-icon name="cube-outline" className="dance-icon"></ion-icon></div>
          <div className="float-container float-8"><ion-icon name="game-controller-outline" className="dance-icon"></ion-icon></div>
        </div>
      </div>

      {/* Sticky Navigation Header */}
      <header className={`header ${headerScrolled ? 'scrolled' : ''}`}>
        <div className="container nav-wrapper">
          <a href="#home" className="logo" onClick={(e) => handleNavClick(e, 'home')}>
            <span className="logo-badge">
              <ion-icon name="terminal-outline" className="logo-icon"></ion-icon>
            </span>
            <div className="logo-text-group">
              <span className="logo-title">RISAJUNE</span>
              <span className="logo-sub">COMPUTER ENGINEERING</span>
            </div>
          </a>

          {/* Desktop Nav Links with Scrollspy Highlighting */}
          <nav className="nav-desktop" aria-label="Main navigation">
            <ul className="nav-links">
              {NAV_SECTIONS.map(({ id, label, icon }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`nav-link ${activeSection === id ? 'active' : ''}`}
                    aria-current={activeSection === id ? 'location' : undefined}
                    onClick={(event) => handleNavClick(event, id)}
                  >
                    <ion-icon name={icon} aria-hidden="true"></ion-icon>
                    <span className="dock-label">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <a
              href={BASE + 'resume.pdf'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary nav-btn"
            >
              <ion-icon name="document-text-outline" className="btn-icon"></ion-icon>
              <span>Resume</span>
            </a>

            <button
              className={`mobile-toggle ${mobileMenuOpen ? 'open' : ''}`}
              ref={mobileToggleRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              <span className="bar"></span>
              <span className="bar"></span>
              <span className="bar"></span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'active' : ''}`} id="mobile-navigation" role="navigation" aria-label="Mobile navigation" aria-hidden={!mobileMenuOpen}>
          <ul className="mobile-nav-links">
            {NAV_SECTIONS.map(({ id, label, icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`${activeSection === id ? 'active' : ''}`}
                  aria-current={activeSection === id ? 'location' : undefined}
                  onClick={(event) => handleNavClick(event, id)}
                >
                  <ion-icon name={icon} aria-hidden="true"></ion-icon>
                  {label}
                </a>
              </li>
            ))}
            <li className="mobile-resume-li">
              <a
                href={BASE + 'resume.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-block"
              >
                <ion-icon name="document-text-outline"></ion-icon> Download Resume
              </a>
            </li>
          </ul>
        </div>
      </header>

      {/* Main Single-Page Content Stream */}
      <main>
        {/* =========================================================
            SECTION 1: HERO / INTRODUCTION (#home)
           ========================================================= */}
        <section className={`hero container ${isLoaded ? 'hero-animated' : ''}`} id="home">
          <div className="hero-content">
            <h1 className="hero-title">
              <span className="hero-greeting">
                <img src={BASE + 'images/picprofile-o.png'} alt="" />
                HELLO, I'M
              </span>
              <span className="hero-name-gradient">RISAJUNE TENORIA</span>
            </h1>

            <p className="hero-role">
              <span className="role-chip">Computer Engineering Student</span>
              <span className="role-divider">•</span>
              <span className="role-chip">Embedded Systems & Full-Stack Developer</span>
            </p>

            <p className="hero-subtitle">
              Passionate about bridging hardware architecture with modern high-performance software.
              Specializing in logic circuit design, embedded IoT prototypes, and intuitive web solutions.
            </p>

            <div className="hero-cta-group">
              <a
                href="#projects"
                className="btn btn-primary btn-large"
                onClick={(e) => handleNavClick(e, 'projects')}
              >
                <ion-icon name="rocket-outline" className="btn-icon"></ion-icon>
                <span>Explore Projects</span>
              </a>
              <a
                href="#contact"
                className="btn btn-outline btn-large"
                onClick={(e) => handleNavClick(e, 'contact')}
              >
                <ion-icon name="chatbubble-ellipses-outline" className="btn-icon"></ion-icon>
                <span>Let's Talk</span>
              </a>
              <a
                href={BASE + 'resume.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-large"
              >
                <ion-icon name="cloud-download-outline" className="btn-icon"></ion-icon>
                <span>CV</span>
              </a>
            </div>

            <div className="hero-top-telemetry">
              <span className="telemetry-bracket">[</span>
              <span className="telemetry-coord">11.77° N, 124.88° E</span>
              <span className="telemetry-dot">•</span>
              <span className="telemetry-loc">SSU ENGG COMPLEX</span>
              <span className="telemetry-dot">•</span>
              <span className="telemetry-status">PORTFOLIO ONLINE</span>
              <span className="telemetry-bracket">]</span>
            </div>

            <div className="hero-badge-pill">
              <span className="status-dot"></span>
              <span>Available for Internships & Collaborations</span>
            </div>

            {/* Quick Metrics Strip */}
            <div className="hero-metrics">
              <div className="metric-item">
                <span className="metric-number">4TH</span>
                <span className="metric-label">Year CpE @ SSU</span>
              </div>
              <div className="metric-separator"></div>
              <div className="metric-item">
                <span className="metric-number">100%</span>
                <span className="metric-label">Commitment & Organization</span>
              </div>
              <div className="metric-separator"></div>
              <div className="metric-item">
                <span className="metric-number">Multi</span>
                <span className="metric-label">Hackathons & Logic Challenges</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-portrait-frame-wrapper">
              <div className="portrait-halo-ring"></div>
              <div className="corner-bracket corner-tl"></div>
              <div className="corner-bracket corner-tr"></div>
              <div className="corner-bracket corner-bl"></div>
              <div className="corner-bracket corner-br"></div>

              <div className="hero-image-frame">
                <div className="hero-glow-back"></div>
                <img
                  src={BASE + 'images/picprofile-o.png'}
                  alt="Risajune Tenoria"
                  className="hero-img"
                  fetchpriority="high"
                  decoding="async"
                />
                <div className="hero-card-floating-badge badge-top">
                  <ion-icon name="hardware-chip"></ion-icon>
                  <span>Embedded & Logic</span>
                </div>
                <div className="hero-card-floating-badge badge-bottom">
                  <ion-icon name="code-slash"></ion-icon>
                  <span>Full-Stack Web</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="core-tech-section" id="skills" aria-label="Core Tech">
          <TechMarquee />
        </section>

        {/* =========================================================
            SECTION 3: RECENT BUILDS (#projects)
           ========================================================= */}
        <section className="projects-section-modern" id="projects">
          <div className="container">
            <div className="section-header-modern" ref={addToRefs}>
              <span className="section-tag-modern">01 • PORTFOLIO</span>
              <h2 className="section-title-modern">Recent Builds</h2>
              <p className="section-subtitle-modern">
                Projects in mobile app development and IoT security
              </p>
            </div>

            {/* Project catalog and filters */}
            <div className="curated-projects-header reveal-on-scroll" ref={addToRefs}>
              <div className="curated-title-group">
                <span className="curated-pill">CATALOG MATRIX</span>
                <h3 className="curated-heading">Explore All Projects by Domain</h3>
              </div>

              <div className="catalog-controls">
                <button
                  type="button"
                  className="motion-control"
                  aria-label="Previous project"
                  aria-controls="project-catalog"
                  aria-disabled={catalogEdges.start}
                  onClick={() => moveCatalog(-1)}
                >
                  <ion-icon name="arrow-back-outline" aria-hidden="true"></ion-icon>
                </button>
                <button
                  type="button"
                  className="motion-control"
                  aria-label="Next project"
                  aria-controls="project-catalog"
                  aria-disabled={catalogEdges.end}
                  onClick={() => moveCatalog(1)}
                >
                  <ion-icon name="arrow-forward-outline" aria-hidden="true"></ion-icon>
                </button>
              </div>

              <div className="project-filter-tabs">
                <button
                  className={`filter-btn ${projectFilter === 'all' ? 'active' : ''}`}
                  aria-pressed={projectFilter === 'all'}
                  onClick={() => setProjectFilter('all')}
                >
                  <ion-icon name="grid-outline"></ion-icon>
                  <span>All Projects</span>
                  <span className="filter-count-badge">{projectsData.length}</span>
                </button>
                <button
                  className={`filter-btn ${projectFilter === 'iot' ? 'active' : ''}`}
                  aria-pressed={projectFilter === 'iot'}
                  onClick={() => setProjectFilter('iot')}
                >
                  <ion-icon name="hardware-chip-outline"></ion-icon>
                  <span>IoT & Embedded</span>
                  <span className="filter-count-badge">
                    {projectsData.filter((p) => p.category === 'iot').length}
                  </span>
                </button>
                <button
                  className={`filter-btn ${projectFilter === 'mobile' ? 'active' : ''}`}
                  aria-pressed={projectFilter === 'mobile'}
                  onClick={() => setProjectFilter('mobile')}
                >
                  <ion-icon name="phone-portrait-outline"></ion-icon>
                  <span>Mobile & Cloud</span>
                  <span className="filter-count-badge">
                    {projectsData.filter((p) => p.category === 'mobile').length}
                  </span>
                </button>
              </div>
            </div>

            <div className="projects-card-grid" id="project-catalog" ref={projectRailRef} aria-live="polite">
              {filteredProjects.map((proj) => (
                <div className="modern-project-card" key={`${projectFilter}-${proj.id}`}>
                  <div className="project-card-details">
                    <div className="project-card-top">
                      <div className="project-card-image-box" style={{ backgroundColor: proj.color }}>
                        <img src={proj.image} alt={proj.title} className="modern-project-img" loading="lazy" decoding="async" />
                      </div>
                      <div>
                        <div className="project-header-row">
                          <h3 className="project-card-heading">{proj.title}</h3>
                          {proj.featured && (
                            <span className="card-featured-badge" title="Flagship Featured Project">
                              <ion-icon name="star"></ion-icon>
                              <span>Featured</span>
                            </span>
                          )}
                        </div>
                        <p className="project-card-subtitle-small">{proj.subtitle}</p>
                      </div>
                    </div>

                    <div className="project-card-meta">
                      <span className="project-category">{proj.tagText}</span>
                      <span className="project-status">
                        <span className="status-dot-small"></span>
                        {proj.status}
                      </span>
                    </div>
                    <p className="project-card-description">{proj.desc}</p>

                    <div className="project-tags-wrap">
                      {proj.tech.map((t, idx) => (
                        <span className="project-tech-badge" key={idx}>
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="project-card-actions-dual">
                      <button
                        type="button"
                        className="btn btn-outline btn-specs-quick"
                        onClick={() => setSelectedProject(proj)}
                      >
                        <ion-icon name="eye-outline" className="btn-icon"></ion-icon>
                        <span>Inspect Specs</span>
                      </button>
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-github-quick"
                      >
                        <ion-icon name="logo-github" className="btn-icon"></ion-icon>
                        <span>GitHub</span>
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 4: ACADEMIC FOUNDATION (#academic)
           ========================================================= */}
        <section className="academic-section-modern" id="academic">
          <div className="container">
            <div className="section-header-modern" ref={addToRefs}>
              <span className="section-tag-modern">02 • EDUCATION</span>
              <h2 className="section-title-modern">Academic Foundation</h2>
              <p className="section-subtitle-modern">
                Rigorous computer engineering education, milestone projects, and hands-on growth
              </p>
            </div>

            {/* Degree Showcase Banner */}
            <div className="academic-degree-banner" ref={addToRefs}>
              <div className="banner-left">
                <div className="academic-seal-box">
                  <ion-icon name="school-outline" className="seal-icon"></ion-icon>
                </div>
                <div>
                  <span className="degree-type-tag">UNDERGRADUATE DEGREE</span>
                  <h3 className="degree-main-heading">Bachelor of Science in Computer Engineering</h3>
                  <p className="degree-school-name">Samar State University — College of Engineering</p>
                </div>
              </div>
              <div className="banner-right">
                <div className="year-badge">
                  <ion-icon name="calendar-outline"></ion-icon>
                  <span>2023 – Present</span>
                </div>
                <span className="status-pill-small">Currently 4TH Year</span>
              </div>
            </div>

            {/* Interactive Timeline Stream */}
            <div className="academic-timeline-stream">
              {/* Year 1: Foundations */}
              <div className="timeline-node" ref={addToRefs}>
                <div className="timeline-marker">
                  <span className="node-number">01</span>
                  <div className="node-line"></div>
                </div>
                <div className="timeline-card">
                  <div className="timeline-card-header">
                    <div className="timeline-card-title-group">
                      <span className="timeline-term-badge">2023 – 2024</span>
                      <h4 className="timeline-year-title">First Year — The Foundations</h4>
                      <p className="timeline-year-sub">Logic & Structural Web + Core Programming</p>
                    </div>
                  </div>

                  <div className="timeline-grid-details">
                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="key-outline"></ion-icon>
                        <span>Key Concepts</span>
                      </div>
                      <ul className="detail-bullet-list">
                        <li>Fundamentals of C++ Programming & Syntax</li>
                        <li>Data Structures, Array Manipulation & Algorithms</li>
                        <li>Logic Breadboarding, Truth Tables & IC Gates</li>
                      </ul>
                    </div>

                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="build-outline"></ion-icon>
                        <span>Tech Stack & Tools</span>
                      </div>
                      <div className="timeline-tech-chips">
                        <span className="tech-badge">C++</span>
                        <span className="tech-badge">VB.NET</span>
                        <span className="tech-badge">Logic ICs</span>
                        <span className="tech-badge">Breadboard</span>
                        <span className="tech-badge">HTML/CSS</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Year 2: Applied Development */}
              <div className="timeline-node" ref={addToRefs}>
                <div className="timeline-marker">
                  <span className="node-number">02</span>
                  <div className="node-line"></div>
                </div>
                <div className="timeline-card">
                  <div className="timeline-card-header">
                    <div className="timeline-card-title-group">
                      <span className="timeline-term-badge">2024 – 2025</span>
                      <h4 className="timeline-year-title">Second Year — Applied Development</h4>
                      <p className="timeline-year-sub">Mobile Applications & System Integration</p>
                    </div>
                  </div>

                  <div className="timeline-grid-details">
                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="key-outline"></ion-icon>
                        <span>Key Concepts</span>
                      </div>
                      <ul className="detail-bullet-list">
                        <li>Android Application Engineering in Native Java</li>
                        <li>Database & Cloud Integration via Google Firebase</li>
                        <li>Data Handling through SQLite & Android Cursors</li>
                        <li>Hardware Description Language (HDL) for digital systems</li>
                      </ul>
                    </div>

                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="build-outline"></ion-icon>
                        <span>Tech Stack & Tools</span>
                      </div>
                      <div className="timeline-tech-chips">
                        <span className="tech-badge">Java</span>
                        <span className="tech-badge">Android Studio</span>
                        <span className="tech-badge">Firebase</span>
                        <span className="tech-badge">SQL</span>
                        <span className="tech-badge">HDL</span>
                      </div>
                    </div>
                  </div>

                  <div className="timeline-project-callout">
                    <span className="callout-tag">KEY MILESTONE PROJECT</span>
                    <p className="callout-desc">
                      <strong>Android Studio Application with Firebase:</strong> Architected a mobile solution
                      integrating live authentication, real-time cloud data synchronization, and persistent local storage.
                    </p>
                  </div>
                </div>
              </div>

              {/* Year 3: Systems & Web Expansion */}
              <div className="timeline-node" ref={addToRefs}>
                <div className="timeline-marker">
                  <span className="node-number">03</span>
                  <div className="node-line last"></div>
                </div>
                <div className="timeline-card">
                  <div className="timeline-card-header">
                    <div className="timeline-card-title-group">
                      <span className="timeline-term-badge">2025 – 2026</span>
                      <h4 className="timeline-year-title">Third Year — Systems & Web Expansion</h4>
                      <p className="timeline-year-sub">Logic Circuits, Modern Web, and Embedded Architectures</p>
                    </div>
                  </div>

                  <div className="timeline-grid-details">
                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="key-outline"></ion-icon>
                        <span>Key Concepts</span>
                      </div>
                      <ul className="detail-bullet-list">
                        <li>Advanced Combinational & Sequential Logic Circuit Design</li>
                        <li>TypeScript & Scalable Component Architecture</li>
                        <li>Cloud Database & Auth via Supabase Ecosystem</li>
                        <li>Microcontroller Interfacing & Embedded Firmware (C/C++)</li>
                      </ul>
                    </div>

                    <div className="detail-column">
                      <div className="detail-block-title">
                        <ion-icon name="build-outline"></ion-icon>
                        <span>Tech Stack & Tools</span>
                      </div>
                      <div className="timeline-tech-chips">
                        <span className="tech-badge">TypeScript</span>
                        <span className="tech-badge">Supabase</span>
                        <span className="tech-badge">React.js</span>
                        <span className="tech-badge">Embedded C</span>
                        <span className="tech-badge">HDL</span>
                      </div>
                    </div>
                  </div>

                  <div className="timeline-project-callout">
                    <span className="callout-tag">KEY MILESTONE PROJECT</span>
                    <p className="callout-desc">
                      <strong>Dynamic Web Applications & Embedded Prototypes:</strong> Developing full-stack web
                      applications connected to Supabase while constructing hardware-in-the-loop embedded prototypes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 5: ACHIEVEMENTS & COMPETITIONS (#achievements)
           ========================================================= */}
        <section className="achievements-section-modern" id="achievements">
          <div className="container">
            <div className="section-header-modern" ref={addToRefs}>
              <span className="section-tag-modern">03 • RECOGNITIONS</span>
              <h2 className="section-title-modern">Achievements & Milestones</h2>
              <p className="section-subtitle-modern">
                Competitive engineering challenges, hackathons, and continuous technical growth
              </p>
            </div>

            <div className="achievements-grid">
              {/* Achievement 1 */}
              <div className="achievement-card" ref={addToRefs}>
                <div className="achievement-icon-wrapper gold">
                  <ion-icon name="trophy-outline"></ion-icon>
                </div>
                <span className="achievement-category">ENGINEERING COMPETITION</span>
                <h3 className="achievement-title">Regional CpE Challenge</h3>
                <p className="achievement-sub">Logic Breadboarding & Circuit Analysis</p>
                <p className="achievement-desc">
                  Competed in the prestigious Regional Computer Engineering Challenge, executing live logic IC gate wiring,
                  debugging digital hardware faults, and applying combinational logic under strict time limits.
                </p>
                <div className="achievement-footer-tag">
                  <ion-icon name="ribbon-outline"></ion-icon>
                  <span>IC Gates • Breadboarding • Boolean Optimization</span>
                </div>
              </div>

              {/* Achievement 2 */}
              <div className="achievement-card" ref={addToRefs}>
                <div className="achievement-icon-wrapper pink">
                  <ion-icon name="flash-outline"></ion-icon>
                </div>
                <span className="achievement-category">COMPETITIVE HACKATHON</span>
                <h3 className="achievement-title">RSCENE 2025 Hackathon</h3>
                <p className="achievement-sub">DaLak8 Native Android Application</p>
                <p className="achievement-desc">
                  Rapidly prototyped and delivered the DaLak8 Android application under hackathon deadlines,
                  implementing Firebase cloud authentication, geolocation features, and interactive UI for real-time users.
                </p>
                <div className="achievement-footer-tag">
                  <ion-icon name="code-working-outline"></ion-icon>
                  <span>Hackathon Finalist • Native Java • Cloud DB</span>
                </div>
              </div>

              {/* Achievement 3 */}
              <div className="achievement-card" ref={addToRefs}>
                <div className="achievement-icon-wrapper blue">
                  <ion-icon name="school-outline"></ion-icon>
                </div>
                <span className="achievement-category">ACADEMIC EXCELLENCE</span>
                <h3 className="achievement-title">Computer Engineering Leadership</h3>
                <p className="achievement-sub">Samar State University • College of Engineering</p>
                <p className="achievement-desc">
                  Maintaining strong academic performance with zero cramming discipline. Consistently proactive in laboratory
                  works, peer collaboration, and technical project execution across all semester coursework.
                </p>
                <div className="achievement-footer-tag">
                  <ion-icon name="checkmark-done-circle-outline"></ion-icon>
                  <span>Time Management • Technical Leadership</span>
                </div>
              </div>

              {/* Achievement 4 */}
              <div className="achievement-card" ref={addToRefs}>
                <div className="achievement-icon-wrapper green">
                  <ion-icon name="ribbon-outline"></ion-icon>
                </div>
                <span className="achievement-category">CONTINUOUS LEARNING</span>
                <h3 className="achievement-title">Technical Certifications</h3>
                <p className="achievement-sub">Web, Mobile & Embedded Credentials</p>
                <p className="achievement-desc">
                  Consistently upskilling in modern engineering stacks—including React.js, Supabase, Firebase Cloud,
                  microcontroller programming, and professional design with Canva.
                </p>
                <div className="achievement-footer-tag">
                  <ion-icon name="shield-checkmark-outline"></ion-icon>
                  <span>Full-Stack • Embedded • Verified Skills</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SECTION 6: CONTACT (#contact)
           ========================================================= */}
        <section className="contact-section-modern" id="contact">
          <div className="container">
            <div className="modern-contact-card" ref={addToRefs}>
              {/* Left Column: Direct Contact Info */}
              <div className="contact-info-column">
                <div className="section-header-modern" ref={addToRefs}>
                  <span className="section-tag-modern">04 • CONNECT</span>
                  <h2 className="section-title-modern">Get In Touch</h2>
                  <p className="section-subtitle-modern">
                    Let's discuss opportunities, technical collaborations, or build something exceptional together
                  </p>
                </div>

                <span className="contact-info-badge">LET'S CONNECT</span>
                <h3 className="contact-info-heading">
                  Let's build something <br />
                  <span className="highlight-text">innovative together.</span>
                </h3>

                <p className="contact-info-body">
                  I am always eager to take on new technical challenges, discuss internship opportunities,
                  and collaborate on impactful software or embedded hardware projects.
                </p>

                <div className="contact-channels">
                  {/* Copy Email Box */}
                  <div className="channel-item email-box">
                    <div className="channel-icon-box">
                      <ion-icon name="mail-outline"></ion-icon>
                    </div>
                    <div className="channel-text">
                      <span className="channel-label">Direct Email</span>
                      <span className="channel-value">risajune.tenoria@ssu.edu.ph</span>
                    </div>
                    <button
                      type="button"
                      className="copy-email-btn"
                      onClick={handleCopyEmail}
                      title="Copy email to clipboard"
                    >
                      <ion-icon name={copiedEmail ? 'checkmark-outline' : 'copy-outline'}></ion-icon>
                      <span>{copiedEmail ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Location Box */}
                  <div className="channel-item">
                    <div className="channel-icon-box">
                      <ion-icon name="location-outline"></ion-icon>
                    </div>
                    <div className="channel-text">
                      <span className="channel-label">Location</span>
                      <span className="channel-value">Catbalogan City, Samar, Philippines</span>
                    </div>
                  </div>

                  {/* Status Box */}
                  <div className="channel-item">
                    <div className="channel-icon-box pulse">
                      <ion-icon name="radio-outline"></ion-icon>
                    </div>
                    <div className="channel-text">
                      <span className="channel-label">Current Availability</span>
                      <span className="channel-value status-available">Open for Internships & Projects</span>
                    </div>
                  </div>
                </div>

                {/* Social Connect Links */}
                <div className="social-connect-block">
                  <span className="social-connect-label">FOLLOW & CONNECT</span>
                  <div className="social-links-grid">
                    <a
                      href="https://github.com/nixxcolle"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-btn"
                      aria-label="GitHub Profile"
                    >
                      <ion-icon name="logo-github"></ion-icon>
                      <span>GitHub</span>
                    </a>
                    <a
                      href="https://web.facebook.com/risajune.tenoria.9"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-btn"
                      aria-label="Facebook Profile"
                    >
                      <ion-icon name="logo-facebook"></ion-icon>
                      <span>Facebook</span>
                    </a>
                    <a
                      href="https://www.instagram.com/_riszone/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-btn"
                      aria-label="Instagram Profile"
                    >
                      <ion-icon name="logo-instagram"></ion-icon>
                      <span>Instagram</span>
                    </a>
                    <a
                      href="#"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-btn"
                      aria-label="LinkedIn Profile"
                    >
                      <ion-icon name="logo-linkedin"></ion-icon>
                      <span>LinkedIn</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Contact Form */}
              <div className="contact-form-column">
                <div className="form-card-wrapper">
                  <h4 className="form-title">Send a Direct Message</h4>
                  <p className="form-subtitle">Fill in the fields below and I'll respond promptly.</p>

                  {formStatus.submitted && (
                    <div className="form-alert-success" role="status">
                      <ion-icon name="checkmark-circle-outline"></ion-icon>
                      <span>Thank you! Your message has been sent successfully. I will get back to you soon.</span>
                    </div>
                  )}

                  <form className="contact-form-modern" onSubmit={handleFormSubmit}>
                    <div className="form-row-two">
                      <div className="form-field">
                        <label htmlFor="name" className="form-label">Your Name</label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          autoComplete="name"
                          value={formData.name}
                          onChange={handleFormChange}
                          placeholder="Juan Dela Cruz"
                          className="modern-input"
                          required
                        />
                      </div>
                      <div className="form-field">
                        <label htmlFor="email" className="form-label">Email Address</label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleFormChange}
                          placeholder="juan@example.com"
                          className="modern-input"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-field">
                      <label htmlFor="subject" className="form-label">Subject</label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleFormChange}
                        placeholder="Internship / Collaboration / Inquiries"
                        className="modern-input"
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="message" className="form-label">Your Message</label>
                      <textarea
                        id="message"
                        name="message"
                        rows="5"
                        value={formData.message}
                        onChange={handleFormChange}
                        placeholder="Write your message or project requirements here..."
                        className="modern-input textarea"
                        required
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary btn-block form-submit-btn"
                      disabled={formStatus.submitting}
                    >
                      {formStatus.submitting ? (
                        <>
                          <span className="spinner"></span>
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <ion-icon name="send-outline" className="btn-icon"></ion-icon>
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modern Global Footer */}
      <footer className="footer-modern">
        <div className="container footer-content-wrapper">
          <div className="footer-top-row">
            <div className="footer-brand">
              <a href="#home" className="footer-logo" onClick={(e) => handleNavClick(e, 'home')}>
                <ion-icon name="terminal-outline" className="footer-logo-icon"></ion-icon>
                <span>Risajune Tenoria</span>
              </a>
              <p className="footer-bio">
                Computer Engineering student crafting resilient digital hardware & full-stack software solutions.
                Samar State University • Catbalogan City, Samar.
              </p>
            </div>

            <div className="footer-nav-columns">
              <div className="footer-nav-col">
                <span className="footer-heading">NAVIGATION</span>
                <ul className="footer-links-list">
                  <li><a href="#home" onClick={(e) => handleNavClick(e, 'home')}>Home</a></li>
                  <li><a href="#skills" onClick={(e) => handleNavClick(e, 'skills')}>Core Tech</a></li>
                  <li><a href="#academic" onClick={(e) => handleNavClick(e, 'academic')}>Academic Foundation</a></li>
                </ul>
              </div>

              <div className="footer-nav-col">
                <span className="footer-heading">PORTFOLIO</span>
                <ul className="footer-links-list">
                  <li><a href="#projects" onClick={(e) => handleNavClick(e, 'projects')}>Recent Builds</a></li>
                  <li><a href="#achievements" onClick={(e) => handleNavClick(e, 'achievements')}>Achievements</a></li>
                  <li><a href="#contact" onClick={(e) => handleNavClick(e, 'contact')}>Contact & Inquiries</a></li>
                  <li><a href={BASE + 'resume.pdf'} target="_blank" rel="noopener noreferrer">Download Resume</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="footer-bottom-row">
            <p className="footer-copyright-text">
              © {new Date().getFullYear()} Risajune Tenoria. Designed & Built with Pride.
            </p>

            <div className="footer-social-icons">
              <a href="https://github.com/nixxcolle" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <ion-icon name="logo-github"></ion-icon>
              </a>
              <a href="https://web.facebook.com/risajune.tenoria.9" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <ion-icon name="logo-facebook"></ion-icon>
              </a>
              <a href="https://www.instagram.com/_riszone/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <ion-icon name="logo-instagram"></ion-icon>
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <ion-icon name="logo-linkedin"></ion-icon>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Scroll To Top Button */}
      <button
        className={`scroll-to-top-btn ${showScrollTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Scroll back to top"
      >
        <ion-icon name="arrow-up-outline"></ion-icon>
      </button>

      {/* In-Page Interactive Project Inspection Modal */}
      {selectedProject && (
        <div
          className="project-modal-backdrop"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
        >
          <div
            className="project-modal-window"
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close-btn"
              onClick={() => setSelectedProject(null)}
              aria-label="Close Project Details"
            >
              <ion-icon name="close-outline"></ion-icon>
            </button>

            <div className="modal-header-section">
              <div className="modal-badges-row">
                <span className="modal-category-badge">{selectedProject.tagText}</span>
                <span className="modal-status-badge">
                  <span className="status-dot-small"></span>
                  {selectedProject.status}
                </span>
              </div>
              <h2 id="modal-project-title" className="modal-project-title">{selectedProject.title}</h2>
              <p className="modal-project-subtitle">{selectedProject.subtitle}</p>
            </div>

            <div className="modal-body-content">
              <div className="modal-preview-canvas" style={{ backgroundColor: selectedProject.color }}>
                <img src={selectedProject.image} alt={selectedProject.title} className="modal-preview-img" />
                <div className="modal-canvas-glow"></div>
              </div>

              <div className="modal-text-block">
                <h4 className="modal-subheading">
                  <ion-icon name="document-text-outline"></ion-icon>
                  <span>Overview & Problem Statement</span>
                </h4>
                <p className="modal-desc-text">{selectedProject.desc}</p>
                {selectedProject.longDesc && <p className="modal-desc-text">{selectedProject.longDesc}</p>}

                <h4 className="modal-subheading">
                  <ion-icon name="hardware-chip-outline"></ion-icon>
                  <span>System Architecture & Telemetry Pipeline</span>
                </h4>
                <div className="modal-architecture-box">
                  <span className="arch-flow-label">DATA & CONTROL PIPELINE:</span>
                  <code className="arch-flow-code">{selectedProject.architecture}</code>
                </div>

                <h4 className="modal-subheading">
                  <ion-icon name="flash-outline"></ion-icon>
                  <span>Key Engineering Highlights</span>
                </h4>
                <ul className="modal-highlights-list">
                  {selectedProject.highlights.map((item, idx) => (
                    <li key={idx}>
                      <ion-icon name="checkmark-circle"></ion-icon>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <h4 className="modal-subheading">
                  <ion-icon name="code-working-outline"></ion-icon>
                  <span>Technologies & Tools Employed</span>
                </h4>
                <div className="modal-tech-pills-row">
                  {selectedProject.tech.map((t, idx) => (
                    <span className="modal-tech-pill" key={idx}>{t}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer-actions">
              <a
                href={selectedProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <ion-icon name="logo-github" className="btn-icon"></ion-icon>
                <span>View Source Code on GitHub</span>
              </a>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setSelectedProject(null)}
              >
                <span>Close Specs</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
