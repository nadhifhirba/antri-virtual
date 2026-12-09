export default function Time({ value }: { value: string }) {
  const [hours, minutes] = value.split('.');
  if (!minutes) return <>{value}</>;
  return (
    <>
      {hours}
      <span className="dot">.</span>
      {minutes}
    </>
  );
}
