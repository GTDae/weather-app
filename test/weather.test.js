import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildUrl, fetchWeather } from "../src/api.js";
import { processWeather } from "../src/process.js";
import { formatDay, formatTemp, formatWind, toFahrenheit } from "../src/units.js";

// A real answer from the service for Cape Town, saved on 4 December 2026 and trimmed.
const fixture = JSON.parse(readFileSync(new URL("./cape-town.fixture.json", import.meta.url)));

const answer = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

test("the URL asks for metric data and encodes the place name", () => {
  const url = new URL(buildUrl("São Paulo/BR?x=1"));
  assert.equal(url.pathname.endsWith("/timeline/S%C3%A3o%20Paulo%2FBR%3Fx%3D1"), true);
  assert.equal(url.searchParams.get("unitGroup"), "metric");
  assert.equal(url.searchParams.get("include"), "current,days");
  assert.equal(url.searchParams.has("key"), false);
});

test("fetchWeather returns the parsed answer and trims the place", async () => {
  const calls = [];
  const raw = await fetchWeather("  Cape Town ", async (url) => {
    calls.push(url);
    return answer(200, fixture);
  });
  assert.equal(raw.resolvedAddress, "Cape Town");
  assert.equal(calls.length, 1);
  assert.match(calls[0], /timeline\/Cape%20Town\?/);
});

test("an empty place is refused without making a request", async () => {
  let called = false;
  const fake = async () => {
    called = true;
  };
  await assert.rejects(fetchWeather("   ", fake), /Type the name/);
  await assert.rejects(fetchWeather(undefined, fake), /Type the name/);
  assert.equal(called, false);
});

test("each kind of failure becomes a message a person can read", async () => {
  await assert.rejects(
    fetchWeather("Zzzz", async () => answer(400)),
    /No place called "Zzzz"/,
  );
  await assert.rejects(
    fetchWeather("Paarl", async () => answer(429)),
    /daily limit/,
  );
  await assert.rejects(
    fetchWeather("Paarl", async () => answer(500)),
    /error \(500\)/,
  );
  const offline = async () => {
    throw new TypeError("Failed to fetch");
  };
  await assert.rejects(fetchWeather("Paarl", offline), /Could not reach/);
});

test("processWeather keeps only what the app needs, from a real answer", () => {
  const weather = processWeather(fixture);
  assert.deepEqual(Object.keys(weather), ["place", "timezone", "current", "days"]);
  assert.equal(weather.place, "Cape Town");
  assert.equal(weather.timezone, "Africa/Johannesburg");
  assert.deepEqual(weather.current, {
    tempC: 19.1,
    feelsLikeC: 19.1,
    conditions: "Partially cloudy",
    icon: "partly-cloudy-day",
    humidity: 68,
    windKph: 9,
  });
  assert.equal(weather.days.length, 5);
  assert.deepEqual(weather.days[0], {
    date: "2026-12-04",
    maxC: 18.9,
    minC: 15,
    conditions: "Rain, Partially cloudy",
    icon: "rain",
    rainChance: 61,
  });
});

test("processWeather refuses an answer with the wrong shape", () => {
  for (const bad of [null, {}, { days: [] }, { currentConditions: {}, days: [] }, { days: [{}] }]) {
    assert.throws(() => processWeather(bad), /does not understand/);
  }
});

test("temperatures convert and format", () => {
  assert.equal(toFahrenheit(0), 32);
  assert.equal(toFahrenheit(100), 212);
  assert.equal(toFahrenheit(-40), -40);
  assert.equal(formatTemp(19.1, "C"), "19°C");
  assert.equal(formatTemp(19.1, "F"), "66°F");
  assert.equal(formatTemp(-0.4, "C"), "0°C");
  assert.equal(formatTemp(-5.5, "C"), "-5°C");
});

test("dates are written as a short day", () => {
  assert.equal(formatDay("2026-12-04"), "Fri 4 Dec");
  assert.equal(formatDay("2027-01-01"), "Fri 1 Jan");
});

test("wind is written in km/h beside Celsius and mph beside Fahrenheit", () => {
  assert.equal(formatWind(17.3, "C"), "17 km/h");
  assert.equal(formatWind(100, "F"), "62 mph");
  assert.equal(formatWind(0, "F"), "0 mph");
});
