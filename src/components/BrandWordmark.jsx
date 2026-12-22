export default function BrandWordmark({ tone = 'light', className = '' }) {
  return (
    <span className={`brand-wordmark brand-wordmark--${tone} ${className}`.trim()}>
      <span className="brand-wordmark__monogram">NS</span>{' '}
      <span className="brand-wordmark__base">MEMORY</span>{' '}
      <span className="brand-wordmark__accent">MAKER</span>
    </span>
  );
}
