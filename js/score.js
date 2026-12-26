// =========================================================
// HINGA - season scores (js/score.js)
// Loaded after the data files and before js/app.js.
//
// Why this file exists: the scores stored in the data compare each crop
// with the rain of the WHOLE YEAR. Farmers in Rwanda grow most crops in one
// rainy season, so we also score each sector against the rain and temperature
// of one season only.
//
// Steps for each sector:
//   1. take a centre point of the sector;
//   2. interpolate (bilinear) the monthly rain and temperature from the
//      25 NASA POWER points in hingaClimate;
//   3. season rain  = sum of the months of the season;
//      season temp  = sector temp + (season mean - annual mean).
//      The sector temp is already corrected for elevation, so we only add
//      the seasonal difference and do not correct for elevation twice;
//   4. EcoCrop score = the lower of the temperature and rain scores.
// =========================================================

// Months are numbered 0 = January ... 11 = December (same order as rain[] and temp[])
var SEASONS = {
  year: { months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  A:    { months: [8, 9, 10, 11, 0, 1] },   // September - February
  B:    { months: [2, 3, 4, 5] },            // March - June
  C:    { months: [6, 7, 8] }                // July - September (dry)
};

// Coffee, tea and cassava stay in the field for most or all of a year,
// so one season's rain does not describe them: always use the whole-year score.
var PERENNIAL_CROPS = ['coffee', 'tea', 'cassava'];

// ---------- 1. The climate grid ----------
// The 25 points form a regular grid: 5 columns (longitude) x 5 rows (latitude).
// We read the origin and the spacing from the data instead of typing them in.
var climateGrid = (function () {
  var lngs = [], lats = [];
  hingaClimate.features.forEach(function (f) {
    var c = f.geometry.coordinates;              // GeoJSON order: [lng, lat]
    if (lngs.indexOf(c[0]) === -1) lngs.push(c[0]);
    if (lats.indexOf(c[1]) === -1) lats.push(c[1]);
  });
  lngs.sort(function (a, b) { return a - b; });  // west to east
  lats.sort(function (a, b) { return b - a; });  // north to south

  // Put each point in its row and column so we can find the 4 neighbours of any place
  var cells = [];
  hingaClimate.features.forEach(function (f) {
    var c = f.geometry.coordinates;
    var row = lats.indexOf(c[1]), col = lngs.indexOf(c[0]);
    cells[row] = cells[row] || [];
    cells[row][col] = f.properties;
  });
  return { lngs: lngs, lats: lats, cells: cells };
})();

// Bilinear interpolation of one month of 'rain' or 'temp' at a place.
// The 4 grid points around the place are weighted by how close they are.
function interpolate(lat, lng, key, month) {
  var g = climateGrid;
  var nCol = g.lngs.length, nRow = g.lats.length;
  // position in "grid units" (0 = first column / row)
  var x = (lng - g.lngs[0]) / (g.lngs[1] - g.lngs[0]);
  var y = (g.lats[0] - lat) / (g.lats[0] - g.lats[1]);
  // keep the place inside the grid (all of Rwanda is inside it anyway)
  x = Math.max(0, Math.min(nCol - 1.0001, x));
  y = Math.max(0, Math.min(nRow - 1.0001, y));
  var col = Math.floor(x), row = Math.floor(y);
  var fx = x - col, fy = y - row;               // 0 to 1 inside the cell
  function v(r, c) { return g.cells[r][c][key][month]; }
  return v(row, col)         * (1 - fx) * (1 - fy) +
         v(row, col + 1)     * fx       * (1 - fy) +
         v(row + 1, col)     * (1 - fx) * fy +
         v(row + 1, col + 1) * fx       * fy;
}

// ---------- 2. EcoCrop score ----------
// 0 at or outside the absolute limits, 100 inside the optimal range, linear in between.
function partScore(value, absMin, optMin, optMax, absMax) {
  if (value <= absMin || value >= absMax) return 0;
  if (value >= optMin && value <= optMax) return 100;
  if (value < optMin) return (value - absMin) / (optMin - absMin) * 100;
  return (absMax - value) / (absMax - optMax) * 100;
}

// Score of one crop for a given temperature (degC) and rain (mm).
// Returns the final score and which factor limits it (used for the "reason").
function cropScore(crop, temp, rain) {
  var t = partScore(temp, crop.tmin, crop.topmn, crop.topmx, crop.tmax);
  var r = partScore(rain, crop.rmin, crop.ropmn, crop.ropmx, crop.rmax);
  return { score: Math.round(Math.min(t, r)), tScore: Math.round(t), rScore: Math.round(r) };
}

// ---------- 3. Season climate of every sector ----------
// We need a centre point that is not affected by Leaflet, so we use the middle
// of the sector's bounding box, computed from the GeoJSON coordinates.
function featureCentre(feature) {
  var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  var polys = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  polys.forEach(function (poly) {
    poly[0].forEach(function (c) {             // outer ring, [lng, lat]
      if (c[0] < minX) minX = c[0]; if (c[0] > maxX) maxX = c[0];
      if (c[1] < minY) minY = c[1]; if (c[1] > maxY) maxY = c[1];
    });
  });
  return { lat: (minY + maxY) / 2, lng: (minX + maxX) / 2 };
}

// Season rain and temperature at any place, given the place's own mean temperature
function seasonClimateAt(lat, lng, placeTemp) {
  var monthT = [], annualT = 0;
  for (var m = 0; m < 12; m++) {
    monthT[m] = interpolate(lat, lng, 'temp', m);
    annualT += monthT[m] / 12;
  }
  var out = {};
  for (var key in SEASONS) {
    var months = SEASONS[key].months, rain = 0, t = 0;
    months.forEach(function (mm) { rain += interpolate(lat, lng, 'rain', mm); t += monthT[mm]; });
    out[key] = {
      rain: Math.round(rain),
      temp: Math.round((placeTemp + (t / months.length - annualT)) * 10) / 10
    };
  }
  return out;
}

// Add to each sector: its centre, its season climate and the season score of every crop.
// Results are stored in feature.properties.season[key][cropId], computed once at start-up.
hingaSectors.features.forEach(function (f) {
  var p = f.properties;
  var c = featureCentre(f);
  p.centre = c;
  p.climate = seasonClimateAt(c.lat, c.lng, p.temp);
  p.climate.year = { rain: p.rain, temp: p.temp };   // whole year: keep the original values
  p.season = {};
  for (var key in SEASONS) {
    p.season[key] = {};
    hingaCrops.forEach(function (crop) {
      if (key === 'year' || PERENNIAL_CROPS.indexOf(crop.id) !== -1) {
        // whole year: use the score already stored in the data (same method)
        p.season[key][crop.id] = cropScore(crop, p.temp, p.rain);
        p.season[key][crop.id].score = p[crop.id];
      } else {
        p.season[key][crop.id] = cropScore(crop, p.climate[key].temp, p.climate[key].rain);
      }
    });
  }
});

// Short helper used by the rest of the code
function getScore(props, season, cropId) { return props.season[season][cropId].score; }

// ---------- 4. A short reason for a score ----------
// Returns a code (not a sentence) so js/lang.js can show it in English or Kinyarwanda.
// The reason is the factor with the lower score, because that one decides the final score.
function scoreReason(props, season, crop) {
  var key = PERENNIAL_CROPS.indexOf(crop.id) !== -1 ? 'year' : season;
  var s = props.season[key][crop.id];
  var clim = props.climate[key];
  if (s.tScore === 100 && s.rScore === 100) return 'ideal';
  if (s.rScore <= s.tScore) {                 // rain is the limiting factor
    if (clim.rain > crop.ropmx) return clim.rain >= crop.rmax ? 'rainTooHigh' : 'rainHigh';
    return clim.rain <= crop.rmin ? 'rainTooLow' : 'rainLow';
  }
  if (clim.temp > crop.topmx) return clim.temp >= crop.tmax ? 'tempTooHigh' : 'tempHigh';
  return clim.temp <= crop.tmin ? 'tempTooLow' : 'tempLow';
}

// Crops of one sector sorted from the best to the worst score for a season
function rankCrops(props, season) {
  return hingaCrops.slice().sort(function (a, b) {
    return getScore(props, season, b.id) - getScore(props, season, a.id);
  });
}
