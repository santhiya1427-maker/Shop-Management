export default function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'navy',
}) {
  return (
    <article className={`summary-card summary-card--${tone}`}>
      <div className="summary-card__top">
        <span className="summary-card__title">{title}</span>
        {Icon && (
          <span className={`summary-card__icon summary-card__icon--${tone}`} aria-hidden="true">
            <Icon />
          </span>
        )}
      </div>
      <div className="summary-card__value">{value}</div>
      {subtitle && <p className="summary-card__subtitle">{subtitle}</p>}
    </article>
  );
}
