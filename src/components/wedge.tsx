type WedgeProps = {
  className?: string;
  size?: number;
};

export default function Wedge({ className, size }: WedgeProps) {
  return (
    <svg
      viewBox="-1 -1 2 2"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle r="1" fill="#fffcfb" />
      <path d="M0 0V-1A1 1 0 0 1 0.866 -0.5Z" fill="#d52b1e" />
    </svg>
  );
}
