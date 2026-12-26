HINGA: AN INTERACTIVE WEB MAP FOR CHOOSING THE RIGHT CROP, IN THE RIGHT PLACE AND SEASON, IN RWANDA
SGE4165 Web-Based Mapping - Group Assignment: Web Map
BSc Surveying and Geomatics, Year 4 - University of Rwanda, College of Science and Technology

GROUP 6 - MEMBERS
No.  Full name           Registration number
1    Mugisha Benjamin    222003867
2    Mbabazi Ben         223016586
3    Nkundimana JMV      223008052
4    MUKIZA Samuelson    223012768
5    RUKUNDO Fabrice     222002191

TOPIC
HINGA ("cultivate" in Kinyarwanda): a web map of the climatic suitability of ten crops
(maize, beans, Irish potato, sweet potato, cassava, rice, sorghum, wheat, coffee and tea)
in each of the 416 sectors of Rwanda, for the whole year and for farming Seasons A, B and C.
Each sector gets a score from 0 to 100 per crop, using the FAO EcoCrop temperature and
rainfall requirements, NASA POWER climate (2001-2025) and the Copernicus GLO-90 elevation model.

HOW TO OPEN
Double-click index.html, or open it with Live Server in VS Code.
All local data is stored in .js files (no fetch of local files), so the page works without
a web server. Leaflet 1.9.4 and Turf.js are included in js/lib.
An internet connection is needed only for the basemap tiles, the web fonts and the live
weather forecast. Without internet, the crop scores, boundaries, search, compare,
measurement and language switch still work, and the weather card shows a message.

FEATURES
- Six sections: Introduction, Objectives, Study area, Interactive map, Key findings, Group members.
- Map of the 416 sectors coloured by crop score, with pop-ups, legend, scale bar, sector search,
  layer control (4 basemaps, districts, border, elevation image, NASA POWER climate points).
- Season switch: Whole year | Season A (Sep-Feb) | Season B (Mar-Jun) | Season C (Jul-Sep).
  The map, legend, crop card, sector counts, pop-ups, advice and compare table follow the season.
  The season we are in today is marked "now".
- "What should I grow here?": the five best crops of the chosen sector for the chosen season,
  with photo, score, class word and a short reason. "Use my location" finds the sector of the
  user (only when the button is pressed; refusal and places outside Rwanda are handled).
- Live 7-day weather from Open-Meteo for the chosen sector: rain (mm), low and high temperature,
  and an alert for days with 20 mm of rain or more (HEAVY_RAIN_MM in js/weather.js, our own
  project threshold).
- Compare two sectors: elevation, temperature, rain and top 3 crops side by side.
- Distance (km) and area (ha) measurement with Turf.js. Approximate, not for legal survey use.
- English / Kinyarwanda switch for buttons, crop names and short messages (js/lang.js).
  Kinyarwanda lines marked "// CHECK" should be checked by a fluent speaker.
- Every score is shown as a number and a class word, not by colour only; keyboard focus is
  visible; animations are switched off for users who ask for reduced motion.

METHOD (SUMMARY)
1. Mean elevation of each sector from the Copernicus DEM.
2. Annual rainfall and mean temperature interpolated from the NASA POWER grid to each sector;
   temperature corrected for elevation with a lapse rate of 6.5 degC per km.
   (These values and the whole-year scores are stored in data/sectors_suitability.js.)
3. Season scores (js/score.js, computed in the browser when the page opens):
   a. centre point of each sector (middle of its bounding box);
   b. bilinear interpolation of the monthly rain and temperature of the 25 NASA POWER points;
   c. season rain = sum of the months of the season;
      season temperature = sector temperature + (season mean - annual mean) of the interpolated
      values, so the elevation correction is not applied twice.
4. EcoCrop score, for temperature and for rain: 0 at or outside the absolute limits, 100 inside
   the optimal range, linear in between. Final score = the lower of the two.
5. Coffee, tea and cassava occupy the land for most or all of a year: they always use their
   whole-year score. Rice is mostly irrigated: the map says that rain alone does not decide.
6. Classes: High 75-100, Moderate 50-74, Marginal 25-49, Low 1-24, Not suitable 0.

LIMITS
The map is a guide, not official farming advice. The climate grid is coarse (0.5 x 0.625 deg).
Soil, slope, irrigation and crop variety are not included. A season is longer than the growing
time of some crops, and EcoCrop rain limits are compared with the total rain of the season.
Season C is dry: rain-fed scores are about 0, and farming then needs irrigation or marshland.

COORDINATE REFERENCE SYSTEM
All data is in WGS 84, EPSG:4326 (longitude, latitude in decimal degrees).
GeoJSON stores [longitude, latitude]; Leaflet uses [latitude, longitude].
The map is displayed in Web Mercator (EPSG:3857) by Leaflet. Distances and areas are
calculated by Turf.js from longitude/latitude on a sphere, not from screen pixels.

FOLDER CONTENTS
index.html        main web page
css/style.css     page and map styles
js/lang.js        all interface text in English and Kinyarwanda, and the T() function
js/score.js       season climate and season scores of every sector
js/app.js         the map: layers, pop-ups, legend, season and crop choice, search,
                  "What should I grow here?", location, language switch, page menu
js/weather.js     live 7-day forecast from Open-Meteo
js/compare.js     compare two sectors
js/measure.js     distance and area measurement (Turf.js)
js/lib/           Leaflet 1.9.4 (leaflet.js, leaflet.css, images/) and turf.min.js
data/             sectors_suitability.js, districts.js, country.js, climate_points.js,
                  crops.js (web data, EPSG:4326) and the original source files
                  (*.geojson, crops.csv, rainfall.csv, temperature.csv)
images/           crop photos (see images/credits.txt) and elevation_rwanda.png
elevation_raw/    Copernicus GLO-90 DEM tiles used to compute elevation
readme.txt        this file

Scripts are loaded at the end of index.html in this order:
leaflet.js, turf.min.js, data files, lang.js, score.js, app.js, weather.js, compare.js, measure.js

DATA SOURCES
- Administrative boundaries: geoBoundaries (CC BY 4.0)
- Climate: NASA POWER, MERRA-2 monthly climatology 2001-2025
- Crop requirements: FAO EcoCrop database
- Elevation: Copernicus GLO-90 DEM (DLR e.V. / Airbus, provided under COPERNICUS by the EU and ESA)
- 7-day forecast: Open-Meteo.com (CC BY 4.0), free, no API key
- Basemaps: Esri, OpenStreetMap contributors, OpenTopoMap
- Libraries: Leaflet 1.9.4 (BSD-2), Turf.js (MIT)
- Crop photos: Wikimedia Commons (see images/credits.txt)

NOTE ON BASEMAPS
The default basemap (Esri light grey) works when index.html is opened by double-click.
The OpenStreetMap and OpenTopoMap tile servers may refuse tiles to pages opened as
file://; if they appear blank, open the page with Live Server.
