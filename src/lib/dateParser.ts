export function parsePublishedDate(pubDateStr: string | null | undefined): Date | null {
  if (!pubDateStr) {
    return null;
  }

  try {
    const date = new Date(pubDateStr);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date;
  } catch {
    return null;
  }
}
