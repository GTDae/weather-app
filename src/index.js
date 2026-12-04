import { fetchWeather } from "./api.js";
import { processWeather } from "./process.js";

// Step three: a form. The result is still only logged.
const form = document.querySelector("#search");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const raw = await fetchWeather(new FormData(form).get("location"));
    console.log(processWeather(raw));
  } catch (error) {
    console.error(error.message);
  }
});
