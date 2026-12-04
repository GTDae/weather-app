// Talking to the weather service. The only file that knows its URL.
// Data from the Visual Crossing Weather API, which needs no key for light use.

const BASE = "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

export function buildUrl(location) {
  const query = new URLSearchParams({
    unitGroup: "metric", // always Celsius. The page converts to Fahrenheit itself
    include: "current,days",
    iconSet: "icons1",
    contentType: "json",
  });
  return `${BASE}/${encodeURIComponent(location)}?${query}`;
}

// Takes a place name and returns the service's raw answer.
// Every way it can fail becomes an Error with a message fit to show a person.
// fetchFn is passed in so the tests can supply a fake.
export async function fetchWeather(location, fetchFn = fetch) {
  const place = String(location ?? "").trim();
  if (place === "") throw new Error("Type the name of a place first.");

  let response;
  try {
    response = await fetchFn(buildUrl(place));
  } catch {
    // fetch rejects only when no answer came back at all.
    throw new Error("Could not reach the weather service. Check your connection.");
  }

  // An answer with a bad status does NOT reject. It has to be checked by hand.
  // This service answers 400, with plain text and not JSON, for a place it cannot find.
  if (response.status === 400) throw new Error(`No place called "${place}" was found.`);
  if (response.status === 429) {
    throw new Error(
      "The free daily limit for weather lookups has been reached. Try again tomorrow.",
    );
  }
  if (!response.ok)
    throw new Error(`The weather service answered with an error (${response.status}).`);

  return response.json();
}
