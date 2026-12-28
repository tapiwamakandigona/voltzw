/** A 20-digit token in groups of four. Groups stay whole when the line wraps,
 *  as on the meter slip, so nobody loses their place while typing it in. */
export default function TokenDigits({ token }: { token: string }) {
  const digits = token.replace(/\D/g, "");
  const groups = digits.match(/\d{1,4}/g) ?? [token];
  return (
    <p className="mt-4 select-all font-mono text-2xl font-bold tracking-wider sm:text-3xl">
      {groups.map((group, i) => (
        <span key={i}>{i > 0 && " "}<span className="whitespace-nowrap">{group}</span></span>
      ))}
    </p>
  );
}
