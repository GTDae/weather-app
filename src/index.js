import { fetchWeather } from "./api.js";
import { processWeather } from "./process.js";

// Step two: cut the answer down to what the app needs, and log that.
fetchWeather("Cape Town").then(processWeather).then(console.log).catch(console.error);
