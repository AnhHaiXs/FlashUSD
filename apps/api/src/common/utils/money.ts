const SCALE = 1_000_000n;

export function parseUsdcToMicros(amount: string): bigint {
  const [wholePart, fractionPart = ''] = amount.split('.');
  const normalizedFraction = `${fractionPart}000000`.slice(0, 6);
  const whole = BigInt(wholePart || '0');
  const fraction = BigInt(normalizedFraction);
  return whole * SCALE + fraction;
}

export function microsToUsdc(amountMicros: bigint): string {
  const whole = amountMicros / SCALE;
  const fraction = amountMicros % SCALE;
  return `${whole.toString()}.${fraction.toString().padStart(6, '0')}`;
}

export function calculateFeeMicros(amountMicros: bigint): bigint {
  return (amountMicros * 10_000n) / 1_000_000n;
}
