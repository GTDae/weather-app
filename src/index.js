import "./styles.css";
import { fetchWeather } from "./api.js";
import { processWeather } from "./process.js";
import { clearWeather, showError, showLoading, showUnit, showWeather } from "./display.js";

const form = document.querySelector("#search");
const UNIT_KEY = "weather.unit";

// What the app remembers between events.
let weather = null; // the last processed answer, always in Celsius
let unit = "C";
let latestRequest = 0;

try {
  if (localStorage.getItem(UNIT_KEY) === "F") unit = "F";
} catch {
  // Storage is blocked. Celsius it is.
}
showUnit(unit);

async function search(place) {
  // Two quick searches can come back in the wrong order.
  // Each one gets a number, and only the newest is allowed to draw.
  latestRequest += 1;
  const thisRequest = latestRequest;

  showLoading(place);
  try {
    const processed = processWeather(await fetchWeather(place));
    if (thisRequest !== latestRequest) return;
    weather = processed;
    showWeather(weather, unit);
  } catch (error) {
    if (thisRequest !== latestRequest) return;
    weather = null; // so switching units cannot bring the old place back
    clearWeather();
    showError(error.message);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const place = new FormData(form).get("location").trim();
  if (place === "") {
    showError("Type the name of a place first.");
    return;
  }
  search(place);
});

document.querySelector(".units").addEventListener("click", (event) => {
  const chosen = event.target.closest("[data-unit]")?.dataset.unit;
  if (!chosen || chosen === unit) return;
  unit = chosen;
  showUnit(unit);
  try {
    localStorage.setItem(UNIT_KEY, unit);
  } catch {
    // Not remembered. Still works.
  }
  if (weather) showWeather(weather, unit); // redraw from data already here
});

search("Cape Town");
