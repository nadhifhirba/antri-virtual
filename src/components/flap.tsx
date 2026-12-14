type FlapProps = {
  value: string;
};

export default function Flap({ value }: FlapProps) {
  return (
    <span className="flap num" aria-hidden="true">
      {value.split('').map((digit, index) => (
        <span key={`${index}-${digit}`} className="flap__card" style={{ animationDelay: `${index * 90}ms` }}>
          <span className="flap__digit">{digit}</span>
        </span>
      ))}
    </span>
  );
}
