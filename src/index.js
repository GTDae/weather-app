import { fetchWeather } from "./api.js";

// Step one of the brief: hit the API and just log what comes back.
fetchWeather("Cape Town").then(console.log).catch(console.error);
