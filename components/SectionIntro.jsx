export default function SectionIntro({ eyebrow, title, children, align = 'left' }) {
  return (
    <div className={`section-intro section-intro-${align}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
