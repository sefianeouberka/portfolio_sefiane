interface CornerBracketsProps {
  colorClass?: string;
  size?: number;
}

export function CornerBrackets({
  colorClass = 'border-[#F4ECE6]/55',
  size = 10,
}: CornerBracketsProps) {
  const style = { width: size, height: size };
  return (
    <>
      <span
        aria-hidden="true"
        style={style}
        className={`pointer-events-none absolute top-0 left-0 border-t border-l ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={style}
        className={`pointer-events-none absolute top-0 right-0 border-t border-r ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={style}
        className={`pointer-events-none absolute bottom-0 left-0 border-b border-l ${colorClass}`}
      />
      <span
        aria-hidden="true"
        style={style}
        className={`pointer-events-none absolute bottom-0 right-0 border-b border-r ${colorClass}`}
      />
    </>
  );
}
