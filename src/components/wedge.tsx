type WedgeProps = {
  size?: number;
};

export default function Wedge({ size }: WedgeProps) {
  return (
    <svg
      viewBox="-1 -1 2 2"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="wedge"
    >
      <circle r="0.94" fill="#fffcfb" />
      <path d="M0 0V-0.94A0.94 0.94 0 0 1 0.814 -0.47Z" fill="#f2a29a" stroke="#111111" strokeWidth="0.07" strokeLinejoin="round" />
    </svg>
  );
}
