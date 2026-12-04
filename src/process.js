// Turns the service's large answer into the small object this app uses.
// A pure function: data in, data out, no network and no page.

const DAYS_SHOWN = 5;

export function processWeather(raw) {
  const now = raw?.currentConditions;
  if (!now || !Array.isArray(raw.days) || raw.days.length === 0) {
    throw new Error("The weather service sent an answer this app does not understand.");
  }

  return {
    place: raw.resolvedAddress,
    timezone: raw.timezone,
    current: {
      tempC: now.temp,
      feelsLikeC: now.feelslike,
      conditions: now.conditions,
      icon: now.icon,
      humidity: Math.round(now.humidity),
      windKph: Math.round(now.windspeed),
    },
    days: raw.days.slice(0, DAYS_SHOWN).map((day) => ({
      date: day.datetime, // "2026-12-04"
      maxC: day.tempmax,
      minC: day.tempmin,
      conditions: day.conditions,
      icon: day.icon,
      rainChance: Math.round(day.precipprob ?? 0),
    })),
  };
}
