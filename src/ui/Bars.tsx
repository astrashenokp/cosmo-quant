export function Bars({ zeros, shots }: { zeros: number; shots: number }) {
  return (
    <>
      {[zeros, shots - zeros].map((count, bit) => (
        <div class="bar" key={bit}>
          <span>{bit}</span>
          <progress max={shots} value={count} />
          <span>{count}</span>
        </div>
      ))}
    </>
  );
}
