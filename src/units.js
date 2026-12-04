// Temperature units. The data is always kept in Celsius.
// Switching units only changes how a number is written, so it needs no new request.

export const toFahrenheit = (celsius) => (celsius * 9) / 5 + 32;

export function formatTemp(celsius, unit) {
  const value = unit === "F" ? toFahrenheit(celsius) : celsius;
  // Math.round(-0.4) is -0, which would print as "-0°C".
  const rounded = Math.round(value) || 0;
  return `${rounded}°${unit}`;
}

// "2026-12-04" -> "Fri 4 Dec". Built from the parts so no time zone can shift the day.
export function formatDay(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(date)
    .replace(",", "");
}
