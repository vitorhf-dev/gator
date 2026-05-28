export function parseDuration(durationStr: string): number | null {
  const regex = /(\d+)(ms|s|m|h)/g;
  let totalMs = 0;
  let matched = false;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(durationStr)) !== null) {
    matched = true;
    const value = Number(match[1]);
    const unit = match[2];

    switch (unit) {
      case "ms":
        totalMs += value;
        break;
      case "s":
        totalMs += value * 1000;
        break;
      case "m":
        totalMs += value * 60_000;
        break;
      case "h":
        totalMs += value * 3_600_000;
        break;
    }
  }

  if (!matched || totalMs <= 0) {
    return null;
  }

  return totalMs;
}
