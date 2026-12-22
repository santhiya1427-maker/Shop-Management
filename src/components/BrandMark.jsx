export default function BrandMark({ size = 'md', className = '' }) {
  return (
    <span
      className={`brand-mark brand-mark--${size} ${className}`.trim()}
      aria-hidden="true"
    >
      <img
        src="/images/ns-memory-maker-logo.jpg"
        alt=""
        className="brand-mark__img"
      />
    </span>
  );
}
