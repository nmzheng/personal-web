/** Keeps dates like "winter 2025–26" on one line, by swapping in a space and a dash that don't break. */
export const keepDates = (text: string) =>
  text.replace(/\b(spring|summer|fall|winter) (\d{4})(?:([–-])(\d{2}))?/g, (_, season, year, dash, end) =>
    dash ? `${season}\u00a0${year}\u2060${dash}\u2060${end}` : `${season}\u00a0${year}`,
  )
