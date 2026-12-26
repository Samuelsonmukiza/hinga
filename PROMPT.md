# Prompt for the VS Code AI agent

## Title

**HINGA: An Interactive Web Map for Choosing the Right Crop, in the Right Place and Season, in Rwanda**

## Your task

You are working in an existing project folder. It already contains a working website made with HTML, CSS, JavaScript and Leaflet 1.9.4. **Improve it. Do not start again and do not remove features that already work.**

HINGA means "cultivate" in Kinyarwanda. A user should be able to click any place in Rwanda and learn which crops suit it, in which farming season, and what weather is expected this week. People should have a reason to come back to it every season and every week.

It is a university group assignment (SGE4165 Web-Based Mapping, University of Rwanda, College of Science and Technology, Group 6). The code must be simple enough for students to explain to their lecturer.

## Before you change anything

1. Read `index.html`, `css/style.css`, `js/app.js`, `readme.txt` and the first lines of each `.js` file in `data/`.
2. Copy `index.html`, `readme.txt`, `css/`, `js/` and `data/` to a backup folder **next to** the project folder, not inside it.
3. Tell me your plan in a short list, then start.

## What already exists (keep it)

- Six sections: Introduction, Objectives, Study area, Interactive map, Key findings, Group members.
- A map of 416 sectors coloured by crop score, with pop-ups, legend, scale bar, sector search, layer control, elevation image and climate points.
- Ten crops: maize, beans, potato, sweet potato, cassava, rice, sorghum, wheat, coffee, tea.
- Data variables: `hingaSectors`, `hingaDistricts`, `hingaCountry`, `hingaClimate` (25 points; `rain[12]` in mm per month, `temp[12]` in °C, January first) and `hingaCrops` (`tmin, topmn, topmx, tmax, rmin, ropmn, ropmx, rmax`).
- `js/lib/turf.min.js` is in the folder but is not used yet.

## Features to add, in this order

### 1. Season switch (most important)

Problem to solve: the present map compares each crop with the rain of the **whole year**. This gives sorghum 0 everywhere, and no sector scores high for potato or wheat, although farmers grow them in one season.

Add buttons: **Whole year | Season A (Sep–Feb) | Season B (Mar–Jun) | Season C (Jul–Sep)**. The map, legend, crop card, sector counts and pop-ups must all follow the chosen season.

Method:
- For each sector, take a centre point and interpolate (bilinear) the monthly rain and temperature from the 25 points in `hingaClimate`.
- Season rain = sum of the season's months.
- Season temperature = the sector's existing `temp` + (interpolated season mean − interpolated annual mean). The existing `temp` is already corrected for elevation, so do not correct it twice.
- Score, for temperature and for rain: 0 at or outside the absolute limits, 100 inside the optimal range, linear in between. Final score = the **lower** of the two.
- Coffee, tea and cassava occupy the land for most or all of a year: always use their whole-year score and say so on screen.
- Rice is mostly grown in irrigated marshland: show the note "Usually irrigated; rain alone does not decide".
- Season C is dry. Rain-fed scores will be about 0 for the seasonal crops. Show the message "Season C normally needs irrigation or marshland", not an empty or broken map.

Check your results. Sectors scoring 75 or more should be **close to** these numbers (small differences are fine):

| Crop | Whole year | Season A | Season B |
|---|---|---|---|
| Maize | 153 | 396 | 114 |
| Beans | 411 | 411 | 408 |
| Potato | 0 | 412 | 412 |
| Sorghum | 0 | 2 | 270 |
| Wheat | 0 | 409 | 0 |

If yours are very different, find the mistake before you continue. Never change data to get a nicer result.

### 2. "What should I grow here?"

When a user clicks a sector, show its **top crops ranked** for the chosen season, with photo, score, class in words, and one short reason, for example "Rain is above the ideal range". Add a **"Use my location"** button (browser geolocation, only when pressed; handle refusal and locations outside Rwanda).

### 3. Live 7-day weather

When a sector is selected, request the forecast from Open-Meteo (free, no key):

`https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Africa%2FKigali&forecast_days=7`

- Show 7 small day cards: date, rain in mm, low and high temperature.
- Show an alert when a day has 20 mm of rain or more. Keep this limit as one named constant, and label it "project threshold".
- Show a loading state. On failure, use `.catch` and show "Weather is unavailable. Check your connection." The rest of the map must keep working.
- If the user clicks another sector quickly, ignore the older answer.
- Credit Open-Meteo.

### 4. Compare two sectors

Let the user choose two sectors and see their elevation, temperature, rain and top crops side by side.

### 5. Distance and area measurement

Use the local Turf.js. The user clicks points, sees the distance in km and the area in hectares, and can clear it. While measuring, clicks must not open sector pop-ups. Do not calculate from screen pixels. State that the result is approximate and not for legal survey use.

### 6. English / Kinyarwanda switch

Translate the buttons, crop names and short messages. Keep all text in one file, `js/lang.js`. Mark any Kinyarwanda you are unsure about with a comment `// CHECK`, so that a fluent speaker can correct it.

## Design

- Keep the present style and colours. Make it feel professional, warm and clear, not like a generic template.
- The map must be large and easy to use on a phone. Test at 375 px and 1366 px wide. No sideways scrolling.
- Do not use colour alone: always show the score number and the class word.
- Good contrast, visible keyboard focus, alt text for images, and small animations only (respect `prefers-reduced-motion`).

## Technical rules

- Plain HTML, CSS and JavaScript only. No React, no build tools, no server, no API keys.
- The site must open by **double-clicking `index.html`** and also with Live Server. So keep local data in `.js` files and do not use `fetch` for local files.
- Relative paths, lowercase file names without spaces.
- Data in EPSG:4326. GeoJSON is [longitude, latitude]; Leaflet is [latitude, longitude].
- Keep Leaflet 1.9.4 and Turf local in `js/lib/`.
- Suggested files: `js/app.js` (map), `js/score.js` (season scores), `js/weather.js`, `js/measure.js`, `js/lang.js`. Load them at the end of the page in the right order.
- Escape text that is put into pop-ups. Comment **why**, in simple English.
- Keep every attribution and photo credit.
- Do not delete anything in `data/`, `images/` or `elevation_raw/`.

## Text to update after the features work

- **Title and introduction:** use the title above.
- **Objectives:** add the season advice and the live weather.
- **Key findings:** recalculate from the final data. Compare the whole-year result with Seasons A and B, and explain why the season changes the answer for potato, wheat and sorghum. Write only what the data shows. Never invent numbers, sources or claims.
- **Limits:** the map is a guide, not official farming advice. The climate grid is coarse. Soil, slope, irrigation and crop variety are not included. The season is longer than the growing time of some crops.
- **Group members:** keep the names exactly as they are, on the page and in `readme.txt`.
- **`readme.txt`:** update the features, method, data sources, file list, CRS and how to open it.

## Finish by testing

Work on one feature at a time and test it before starting the next. At the end, open the page and check:

1. No errors in the browser Console (F12) and no missing files.
2. It opens by double-click and with Live Server.
3. All ten crops work with all four season choices.
4. Pop-ups, legend, search, layers, compare, measurement and language all work.
5. With the internet off, crop scores and boundaries still work, and the weather shows its message.
6. It works at phone width.

Then give me: a short list of what you changed, what you tested and the result, anything that does not work, and a simple explanation of each JavaScript file that I can use with my lecturer. If you could not test something, say so.
