// Everything that touches the page.
import { formatDay, formatTemp, formatWind } from "./units.js";

const status = document.querySelector("#status");
const result = document.querySelector("#result");
const submitButton = document.querySelector("#search button");
const unitButtons = document.querySelectorAll("[data-unit]");

// Icons are loaded on demand. Webpack sees the pattern "./icons/*.svg",
// bundles every file that matches, and import() fetches only the one asked
// for. Each import() returns a promise for the module, whose default export
// is the image's path.
async function loadIcon(name) {
  try {
    const module = await import(`./icons/${name}.svg`);
    return module.default;
  } catch {
    const fallback = await import("./icons/cloudy.svg"); // an icon name we have no drawing for
    return fallback.default;
  }
}

async function setIcon(image, name) {
  image.dataset.icon = name;
  const path = await loadIcon(name);
  // If a newer search finished while this icon was loading, leave its icon alone.
  if (image.dataset.icon === name) image.src = path;
}

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function showLoading(place) {
  status.textContent = `Fetching the weather for ${place}...`;
  status.className = "status loading";
  submitButton.disabled = true;
  result.setAttribute("aria-busy", "true");
}

export function showError(message) {
  status.textContent = message;
  status.className = "status error";
  submitButton.disabled = false;
  result.removeAttribute("aria-busy");
}

// Takes the last place's weather off the page. Used when a search fails:
// left up under the error, the old place reads as the answer to the new search.
export function clearWeather() {
  result.hidden = true;
}

// Draws everything from the processed weather object. Called again, with the
// same object, when the unit is switched. No new request is needed for that.
export function showWeather(weather, unit) {
  status.textContent = "";
  status.className = "status";
  submitButton.disabled = false;
  result.removeAttribute("aria-busy");

  const { current } = weather;
  document.querySelector("#place").textContent = weather.place;
  document.querySelector("#now-temp").textContent = formatTemp(current.tempC, unit);
  document.querySelector("#now-conditions").textContent = current.conditions;
  document.querySelector("#now-details").textContent =
    `Feels like ${formatTemp(current.feelsLikeC, unit)}. Humidity ${current.humidity}%. Wind ${formatWind(current.windKph, unit)}.`;

  const nowIcon = document.querySelector("#now-icon");
  nowIcon.alt = current.conditions;
  setIcon(nowIcon, current.icon);

  const items = weather.days.map((day) => {
    const item = element("li", "", "day");
    const icon = element("img", "", "icon");
    icon.alt = day.conditions;
    icon.width = 40;
    icon.height = 40;
    setIcon(icon, day.icon);
    item.append(
      element("span", formatDay(day.date), "date"),
      icon,
      element("span", `${formatTemp(day.maxC, unit)} / ${formatTemp(day.minC, unit)}`, "range"),
      element("span", `Rain ${day.rainChance}%`, "muted"),
    );
    return item;
  });
  document.querySelector("#days").replaceChildren(...items);

  result.hidden = false;
}

export function showUnit(unit) {
  for (const button of unitButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.unit === unit));
  }
}
