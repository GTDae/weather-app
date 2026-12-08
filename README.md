# weather-app

The Weather App project from [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-weather-app), JavaScript course. Type a place, get the current weather and five days, in Celsius or Fahrenheit.

![The weather app showing Cape Town's weather and a five day forecast](docs/screenshot.jpg)

**Live:** https://gtdae.github.io/weather-app/

Weather data from [Visual Crossing](https://www.visualcrossing.com/). The brief names this service because it needs no sign-up and no API key for light use, so there is no key in this repository.

## How it is put together

Built in the order the brief gives: first a function that hits the API and logs the answer (commit B), then one that cuts the answer down (C), then a form (D), then the page (E).

| File             | Job                                                                               | Touches the page? |
| ---------------- | --------------------------------------------------------------------------------- | ----------------- |
| `src/api.js`     | Builds the URL and makes the request. Turns every failure into a readable message | No                |
| `src/process.js` | Reduces the service's large answer to the small object the app uses               | No                |
| `src/units.js`   | Celsius to Fahrenheit, and date formatting                                        | No                |
| `src/display.js` | Draws the weather, the loading state and errors                                   | Yes               |
| `src/index.js`   | Joins them, and handles the form and the unit buttons                             | Yes               |

Things worth knowing:

- **`fetch` does not reject on a bad status.** This service answers 400, in plain text, for a place it cannot find. `api.js` checks the status by hand before trying to read JSON.
- **Switching units makes no request.** The data is always held in Celsius and only the formatting changes.
- **Icons use dynamic `import()`.** Webpack bundles every file matching `./icons/*.svg` as its own small chunk, and the browser fetches only the ones a forecast needs.
- **A slow answer cannot overwrite a newer one.** Each search gets a number and only the latest may draw.
- The nine icons are my own drawings, one per name in the service's basic icon set.

## Running it

```
npm install
npm test         # 8 tests, no network: they use a saved real answer
npm run dev
npm run build
npm run lint
```

## Checked

9 Node tests cover the request, the error cases, the processing and the unit maths. The production build was then driven in headless Chrome against the live service: the default place, a second search, the unit toggle, and a place that does not exist.

Changed on review, 8 December 2026: a failed search now takes the last place's weather off the page, where before it stayed up under the error. And the wind is written in mph when Fahrenheit is chosen. Both were tried in Chrome against the live service.

Not checked: the 429 "daily limit" message against the real service. It is only tested with a fake response.
