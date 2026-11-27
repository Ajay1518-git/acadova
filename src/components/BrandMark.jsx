// The ACADOVA mark: a nova star rising out of an orbit ring.
// "bg" is the colour behind the mark; it creates the small gap between star and ring.
export default function BrandMark({
  size = 28,
  star = 'currentColor',
  ring = '#8FB3CC',
  bg = 'transparent',
  className = '',
}) {
  return (
    <svg
      viewBox="10 8 60 62"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="ACADOVA"
    >
      <ellipse
        cx="40"
        cy="58"
        rx="27"
        ry="8"
        fill="none"
        stroke={ring}
        strokeWidth="3.5"
      />

      <path
        d="M40 10 Q42.5 31.5 62 34 Q42.5 36.5 40 58 Q37.5 36.5 18 34 Q37.5 31.5 40 10 Z"
        fill={star}
        stroke={bg}
        strokeWidth="3"
        strokeLinejoin="miter"
      />
    </svg>
  )
}
