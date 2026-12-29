export function formatUSD(amount, options = {}) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = safe.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });

  if (options.perUnit) return `$${formatted} / unit`;
  return `$${formatted}`;
}