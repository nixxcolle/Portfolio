const technologies = [
  ['hardware-chip-outline', 'Logic Circuits'],
  ['code-outline', 'C / C++'],
  ['logo-javascript', 'JavaScript'],
  ['logo-react', 'React.js'],
  ['logo-firebase', 'Firebase'],
  ['server-outline', 'Supabase'],
  ['phone-portrait-outline', 'Android & Java'],
  ['git-merge-outline', 'Git & GitHub'],
];

export default function TechMarquee() {
  return (
    <div className="skills-band">
      <h2>CORE TECH</h2>
      <div className="skills-window">
        <div className="skills-reel">
          {[0, 1].map(copy => (
            <ul key={copy} aria-hidden={copy === 1 || undefined}>
              {technologies.map(([icon, label]) => (
                <li key={label}><ion-icon name={icon} aria-hidden="true" />{label}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
