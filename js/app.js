// =========================================================
// HINGA web map - interactive behaviour (Leaflet 1.9.4)
// Data files loaded before this script (see index.html):
//   hingaCountry, hingaDistricts, hingaSectors, hingaClimate, hingaCrops
// js/lang.js gives T('key') for every word on screen (English or Kinyarwanda).
// js/score.js runs before this file and adds the season scores to each sector.
// Remember: GeoJSON is [longitude, latitude]; Leaflet is [latitude, longitude].
// =========================================================

// ---------- 1. Basemaps ----------
var light = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors', maxZoom: 16
});
var osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors', maxZoom: 19
});
var topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap (CC-BY-SA)', maxZoom: 17
});
var imagery = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics', maxZoom: 19
});

// ---------- 2. The map ----------
var map = L.map('map', { center: [-1.94, 29.88], zoom: 8, minZoom: 7, layers: [light], zoomSnap: 0.5 });
var rwandaBounds = [[-2.84, 28.86], [-1.05, 30.90]];
map.fitBounds(rwandaBounds);
map.setMaxBounds([[-3.6, 27.9], [-0.3, 31.9]]);
L.control.scale({ imperial: false }).addTo(map);

// ---------- 3. Suitability classes ----------
// The same limits and colours are used in the legend and in css/style.css.
// 'key' is used to find the class word in js/lang.js (class_high, ...).
var CLASSES = [
  { min: 75, key: 'high', range: '75 - 100', color: '#1b6b3a' },
  { min: 50, key: 'mod',  range: '50 - 74',  color: '#84b84c' },
  { min: 25, key: 'marg', range: '25 - 49',  color: '#ecd060' },
  { min: 1,  key: 'low',  range: '1 - 24',   color: '#e08a32' },
  { min: 0,  key: 'none', range: '0',        color: '#a9402f' }
];

function getClass(score) {
  for (var i = 0; i < CLASSES.length; i++) {
    if (score >= CLASSES[i].min) return CLASSES[i];
  }
  return CLASSES[CLASSES.length - 1];
}
function getColor(score) { return getClass(score).color; }

// Crop lookup by id, and the crop shown at the start
var cropById = {};
for (var c = 0; c < hingaCrops.length; c++) { cropById[hingaCrops[c].id] = hingaCrops[c]; }
var currentCrop = 'maize';
var currentSeason = 'year';   // 'year', 'A', 'B' or 'C' (see SEASONS in js/score.js)

// Words shown on screen, in the chosen language
// (crop names in Kinyarwanda come from the data file: the 'kin' field)
function cropName(cropId) { return currentLang === 'rw' ? cropById[cropId].kin : cropById[cropId].name; }
function classLabel(score) { return T('class_' + getClass(score).key); }
function seasonLong(key) { return T('seasonLong_' + key); }
function provinceName(prov) { return T('prov_' + prov.replace(' ', '')); }   // e.g. prov_Northern

// Score of the chosen crop and season for one sector
function scoreOf(p, cropId) { return getScore(p, currentSeason, cropId || currentCrop); }
function isPerennial(cropId) { return PERENNIAL_CROPS.indexOf(cropId) !== -1; }

// Escape text before putting it in HTML, so a name can never break a pop-up
function esc(text) {
  return String(text).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}

// Class word inside a coloured outline: the number and the word are always shown,
// so the map is readable without seeing colours
function classBadge(score) {
  return '<span class="cls-word" style="border-color:' + getColor(score) + '">' + esc(classLabel(score)) + '</span>';
}

// Notes that explain a score: perennial crops, rice and the dry Season C
function cropNotes(cropId) {
  var notes = [];
  if (isPerennial(cropId) && currentSeason !== 'year') notes.push(T('notePerennial'));
  if (cropId === 'rice') notes.push(T('noteRice'));
  if (currentSeason === 'C' && !isPerennial(cropId)) notes.push(T('noteSeasonC'));
  return notes;
}

// ---------- 4. Thematic layers ----------
// 4a. Sector suitability (choropleth)
function sectorStyle(feature) {
  return {
    fillColor: getColor(scoreOf(feature.properties)),
    fillOpacity: 0.78,
    color: '#ffffff',
    weight: 0.6
  };
}

function scoreBars(p) {
  var html = '<div class="scores">';
  for (var i = 0; i < hingaCrops.length; i++) {
    var cr = hingaCrops[i];
    var v = scoreOf(p, cr.id);
    html += '<span class="' + (cr.id === currentCrop ? 'sel' : '') + '">' + esc(cropName(cr.id)) +
            (isPerennial(cr.id) && currentSeason !== 'year' ? '*' : '') + '</span>' +
            '<div class="bar"><span style="width:' + v + '%;background:' + getColor(v) + '"></span></div>' +
            '<em>' + v + '</em>';
  }
  html += '</div>';
  if (currentSeason !== 'year') html += '<p class="pop-note">* ' + esc(T('starNote')) + '</p>';
  return html;
}

function sectorPopup(layer) {
  var p = layer.feature.properties;
  var score = scoreOf(p);
  var clim = p.climate[currentSeason];
  var notes = cropNotes(currentCrop);
  return '<div class="pop">' +
    '<h4>' + esc(p.sector) + '</h4>' +
    '<p class="where">' + esc(T('districtOf').replace('{d}', p.district)) + ', ' + esc(provinceName(p.province)) +
    ' &middot; ' + p.area + ' km&sup2;</p>' +
    '<p class="pop-season">' + esc(seasonLong(currentSeason)) + '</p>' +
    '<div class="clim">' +
      '<div><b>' + p.elev.toLocaleString() + ' m</b>' + esc(T('elevationLow')) + '</div>' +
      '<div><b>' + clim.temp + ' &deg;C</b>' + esc(T('meanTempShort')) + '</div>' +
      '<div><b>' + clim.rain.toLocaleString() + ' mm</b>' + esc(currentSeason === 'year' ? T('rainYearLow') : T('rainSeasonLow')) + '</div>' +
    '</div>' +
    '<p style="margin:0 0 8px"><b>' + esc(cropName(currentCrop)) + ':</b> ' + score + '/100 ' + classBadge(score) + '</p>' +
    (notes.length ? '<p class="pop-note">' + esc(notes.join(' ')) + '</p>' : '') +
    scoreBars(p) +
    '<a class="pop-link" href="#advice">' + esc(T('adviceTitle')) + ' &darr;</a>' +
    '</div>';
}

var sectorLayer = L.geoJSON(hingaSectors, {
  style: sectorStyle,
  onEachFeature: function (feature, layer) {
    layer.bindPopup(sectorPopup, { maxWidth: 300, minWidth: 250 });
    // Clicking a sector also fills the "What should I grow here?" panel
    layer.on('click', function () { selectSector(layer); });
    layer.bindTooltip(esc(feature.properties.sector), { sticky: true, className: 'sector-tip', direction: 'top' });
    layer.on({
      mouseover: function (e) {
        e.target.setStyle({ weight: 2.5, color: '#0e1d17', fillOpacity: 0.9 });
        e.target.bringToFront();
      },
      mouseout: function (e) { sectorLayer.resetStyle(e.target); }
    });
  }
}).addTo(map);

// 4b. District boundaries
var districtLayer = L.geoJSON(hingaDistricts, {
  style: { color: '#102019', weight: 1.4, fill: false, opacity: 0.85 },
  interactive: false
}).addTo(map);

// 4c. Country border
var countryLayer = L.geoJSON(hingaCountry, {
  style: { color: '#0e1d17', weight: 2.8, fill: false },
  interactive: false
}).addTo(map);

// 4d. Elevation (raster exported from the Copernicus DEM as a PNG)
// bounds = [[south, west], [north, east]]
var elevation = L.imageOverlay('images/elevation_rwanda.png',
  [[-2.84, 28.861667], [-1.046667, 30.9]], { opacity: 0.9, alt: 'Elevation of Rwanda' });

// 4e. NASA POWER climate grid points with a monthly chart in the pop-up
function climateChart(p) {
  // Bars = monthly rainfall (mm); line = monthly temperature (degC)
  var w = 240, h = 110, top = 16, base = 88, bw = 16;
  var letters = T('monthLetters');
  var maxR = Math.max.apply(null, p.rain);   // tallest bar = wettest month
  var svg = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' +
            esc(T('chartAria')) + '">';
  var pts = [];
  for (var i = 0; i < 12; i++) {
    var x = 10 + i * 19;
    var bh = Math.min(p.rain[i], maxR) / maxR * (base - top);
    svg += '<rect x="' + x + '" y="' + (base - bh) + '" width="' + bw + '" height="' + bh + '" rx="2" fill="#2a7fb8"><title>' +
           p.rain[i] + ' mm</title></rect>';
    svg += '<text x="' + (x + bw / 2) + '" y="102" font-size="9" text-anchor="middle" fill="#5a6b63">' + letters[i] + '</text>';
    var ty = base - (p.temp[i] - 10) / 20 * (base - top);   // 10-30 degC scale
    pts.push((x + bw / 2) + ',' + ty.toFixed(1));
  }
  svg += '<text x="' + (w - 4) + '" y="9" font-size="9" text-anchor="end" fill="#2a7fb8">' + esc(T('wettestMonth')) + ': ' + maxR + ' mm</text>';
  svg += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#b4472c" stroke-width="2"/>';
  svg += '<line x1="8" x2="' + (w - 4) + '" y1="' + base + '" y2="' + base + '" stroke="#c9d3cd"/></svg>';
  return svg;
}

function climatePopup(layer) {
  var p = layer.feature.properties;
  var ll = layer.feature.geometry.coordinates;   // [lng, lat]
  return '<div class="pop"><h4>' + esc(T('climatePoint')) + '</h4>' +
    '<p class="where">' + Math.abs(ll[1]).toFixed(2) + '&deg; S, ' + ll[0].toFixed(3) + '&deg; E &middot; NASA POWER 2001-2025</p>' +
    '<div class="clim"><div><b>' + p.rain_ann.toLocaleString() + ' mm</b>' + esc(T('rainYearLow')) + '</div>' +
    '<div><b>' + p.temp_ann + ' &deg;C</b>' + esc(T('meanTempShort')) + '</div></div>' +
    climateChart(p) +
    '<p style="margin:4px 0 0;font-size:11px;color:#5a6b63"><span style="color:#2a7fb8">&#9632;</span> ' + esc(T('chartRain')) + ' &nbsp; ' +
    '<span style="color:#b4472c">&#9473;</span> ' + esc(T('chartTemp')) + '</p></div>';
}

var climateLayer = L.geoJSON(hingaClimate, {
  pointToLayer: function (feature, latlng) {
    return L.circleMarker(latlng, {
      radius: Math.max(4, 4 + (feature.properties.rain_ann - 1000) / 120),
      color: '#ffffff', weight: 1.5, fillColor: '#2a7fb8',
      fillOpacity: feature.properties.in_rwanda ? 0.9 : 0.45
    });
  },
  onEachFeature: function (feature, layer) {
    layer.bindPopup(climatePopup, { minWidth: 250 });   // a function, so it follows the language
  }
});

// ---------- 5. Layer control ----------
// Built by a function so it can be built again with the names in the other language
var layerControl = null;
function buildLayerControl() {
  if (layerControl) map.removeControl(layerControl);
  var baseMaps = {};
  baseMaps[T('baseLight')] = light;
  baseMaps['OpenStreetMap'] = osm;
  baseMaps[T('baseTopo')] = topo;
  baseMaps[T('baseImagery')] = imagery;
  var overlays = {};
  overlays[T('layerSectors')] = sectorLayer;
  overlays[T('layerDistricts')] = districtLayer;
  overlays[T('layerBorder')] = countryLayer;
  overlays[T('layerElevation')] = elevation;
  overlays[T('layerClimate')] = climateLayer;
  layerControl = L.control.layers(baseMaps, overlays, { collapsed: true }).addTo(map);
}
buildLayerControl();

// ---------- 6. Legend (updates with the crop, the season and the visible layers) ----------
var legend = L.control({ position: 'bottomright' });
legend.onAdd = function () {
  this._div = L.DomUtil.create('div', 'legend');
  L.DomEvent.disableClickPropagation(this._div);
  this.update();
  return this._div;
};
legend.update = function () {
  var html = '';
  if (map.hasLayer(sectorLayer)) {
    html += '<b>' + esc(T('suitabilityOf').replace('{c}', cropName(currentCrop))) + '</b>' +
      '<span class="legend-season">' + esc(seasonLong(currentSeason)) + '</span>';
    for (var i = 0; i < CLASSES.length; i++) {
      html += '<i style="background:' + CLASSES[i].color + '"></i>' + CLASSES[i].range + ' &nbsp;' + esc(T('class_' + CLASSES[i].key)) + '<br>';
    }
  }
  if (map.hasLayer(elevation)) {
    html += (html ? '<div class="sep"></div>' : '') + '<b>' + esc(T('elevationM')) + '</b>' +
      '<div class="ramp" style="background:linear-gradient(90deg,#2e5e3e,#628c4a,#b2ba68,#d6b670,#b07c4e,#7c563e,#968c86,#fafaf8)"></div>' +
      '<div class="ramp-labels"><span>900</span><span>2,200</span><span>4,500</span></div>';
  }
  if (map.hasLayer(districtLayer)) {
    html += (html ? '<div class="sep"></div>' : '') + '<span class="line-sym"></span>' + esc(T('districtBoundary')) + '<br>';
  }
  if (map.hasLayer(climateLayer)) {
    html += '<span class="dot-sym"></span>' + esc(T('climatePoint'));
  }
  this._div.innerHTML = html || '<b>' + esc(T('legend')) + '</b>' + esc(T('legendEmpty'));
};
legend.addTo(map);

map.on('overlayadd overlayremove', function () { legend.update(); });

// ---------- 7. Crop selector, season switch and crop card ----------
function cropStats(id) {
  var counts = [0, 0, 0, 0, 0];
  sectorLayer.eachLayer(function (layer) {
    var s = scoreOf(layer.feature.properties, id);
    for (var i = 0; i < CLASSES.length; i++) {
      if (s >= CLASSES[i].min) { counts[i]++; break; }
    }
  });
  return counts;
}

function updateCropCard() {
  var cr = cropById[currentCrop];
  var counts = cropStats(currentCrop);
  var total = hingaSectors.features.length;
  var notes = cropNotes(currentCrop);
  var rainWord = currentSeason === 'year' || isPerennial(currentCrop) ? T('rainYearLow') : T('rainSeasonCompared');
  var html =
    '<div class="photo" style="background-image:url(images/' + cr.id + '.jpg)" role="img" aria-label="' +
      esc(T('photoOf').replace('{c}', cropName(cr.id))) + '"></div>' +
    '<h4>' + esc(cropName(cr.id)) + '</h4>' +
    '<p class="sci">' + esc(cr.sci) + ' &middot; ' + esc(currentLang === 'rw' ? cr.name : cr.kin) + '</p>' +
    '<div class="req">' +
      '<div><b>' + cr.topmn + '-' + cr.topmx + ' &deg;C</b>' + esc(T('optTemp')) + '</div>' +
      '<div><b>' + cr.ropmn.toLocaleString() + '-' + cr.ropmx.toLocaleString() + ' mm</b>' + esc(T('optimal')) + ' ' + esc(rainWord) + '</div>' +
      '<div><b>' + cr.tmin + '-' + cr.tmax + ' &deg;C</b>' + esc(T('absTemp')) + '</div>' +
      '<div><b>' + cr.rmin.toLocaleString() + '-' + cr.rmax.toLocaleString() + ' mm</b>' + esc(T('absolute')) + ' ' + esc(rainWord) + '</div>' +
    '</div>';
  for (var n = 0; n < notes.length; n++) { html += '<p class="note">' + esc(notes[n]) + '</p>'; }
  html += '<p class="panel-title" style="margin-bottom:8px">' +
    esc(T('sectorsPerClass').replace('{s}', seasonLong(currentSeason)).replace('{n}', total)) + '</p><div class="class-bars">';
  for (var i = 0; i < CLASSES.length; i++) {
    html += '<div class="class-row"><span>' + esc(T('class_' + CLASSES[i].key)) + '</span>' +
            '<div class="bar"><span style="width:' + (counts[i] / total * 100) + '%;background:' + CLASSES[i].color + '"></span></div>' +
            '<b>' + counts[i] + '</b></div>';
  }
  html += '</div>';
  document.getElementById('crop-card').innerHTML = html;
}

function selectCrop(id) {
  currentCrop = id;
  sectorLayer.setStyle(sectorStyle);
  var buttons = document.querySelectorAll('.crop-btn');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].classList.toggle('active', buttons[i].getAttribute('data-crop') === id);
    buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-crop') === id);
  }
  if (!map.hasLayer(sectorLayer)) { sectorLayer.addTo(map); }
  map.closePopup();
  legend.update();
  updateCropCard();
  updateAdvice();   // the ranked list follows the season too
  // Tell the other files (weather, compare, measure) that the view has changed
  document.dispatchEvent(new CustomEvent('viewchanged'));
}

// Season buttons: change the season and redraw everything that shows a score
function selectSeason(key) {
  currentSeason = key;
  var buttons = document.querySelectorAll('.season-btn');
  for (var i = 0; i < buttons.length; i++) {
    var on = buttons[i].getAttribute('data-season') === key;
    buttons[i].classList.toggle('active', on);
    buttons[i].setAttribute('aria-pressed', on);
  }
  // A message under the buttons for the dry season, so the map never looks broken
  document.getElementById('season-msg').textContent = key === 'C' ? T('seasonCMsg') : '';
  selectCrop(currentCrop);
}
var seasonButtons = document.querySelectorAll('.season-btn');
for (var sb = 0; sb < seasonButtons.length; sb++) {
  seasonButtons[sb].onclick = function () { selectSeason(this.getAttribute('data-season')); };
}

// Mark the season we are in today, so a returning visitor sees what matters now.
// September is in both A and C; we mark A because it is the main sowing time.
function todaysSeason() {
  var m = new Date().getMonth();            // 0 = January
  if (m >= 8 || m <= 1) return 'A';
  if (m >= 2 && m <= 5) return 'B';
  return 'C';
}
var nowBtn = document.querySelector('.season-btn[data-season="' + todaysSeason() + '"]');
nowBtn.classList.add('now');
nowBtn.insertAdjacentHTML('beforeend', ' <span class="now-tag" data-i18n="now">now</span>');

// Build one button per crop
var list = document.getElementById('crop-list');
for (var k = 0; k < hingaCrops.length; k++) {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'crop-btn';
  btn.setAttribute('data-crop', hingaCrops[k].id);
  btn.innerHTML = '<img src="images/' + hingaCrops[k].id + '.jpg" alt=""><span class="crop-name"></span>';
  btn.onclick = function () { selectCrop(this.getAttribute('data-crop')); };
  list.appendChild(btn);
}
function updateCropButtons() {
  var names = document.querySelectorAll('.crop-btn');
  for (var i = 0; i < names.length; i++) {
    names[i].querySelector('.crop-name').textContent = cropName(names[i].getAttribute('data-crop'));
  }
}

// ---------- 8. Search a sector by name ----------
// Some sector names exist in more than one district, so suggestions show "Sector (District)"
var options = [];
sectorLayer.eachLayer(function (layer) {
  var p = layer.feature.properties;
  options.push(p.sector + ' (' + p.district + ')');
});
options.sort();
document.getElementById('sector-list').innerHTML = options.map(function (o) { return '<option value="' + esc(o) + '">'; }).join('');

function searchSector() {
  var text = document.getElementById('search-text').value.trim().toLowerCase();
  var result = document.getElementById('search-result');
  if (!text) { result.textContent = T('typeSector'); return; }

  var matches = [];
  sectorLayer.eachLayer(function (layer) {
    var p = layer.feature.properties;
    var full = (p.sector + ' (' + p.district + ')').toLowerCase();
    if (full === text || p.sector.toLowerCase() === text) { matches.push(layer); }
  });
  if (matches.length === 0) {           // no exact match: accept part of a name
    sectorLayer.eachLayer(function (layer) {
      if (layer.feature.properties.sector.toLowerCase().indexOf(text) !== -1) { matches.push(layer); }
    });
  }

  if (matches.length === 0) {
    result.textContent = T('notFound');
  } else {
    var group = L.featureGroup(matches);
    map.closePopup();
    map.fitBounds(group.getBounds(), { maxZoom: 12, padding: [30, 30], animate: false });
    matches[0].openPopup(matches[0].getBounds().getCenter());
    selectSector(matches[0]);
    result.textContent = matches.length > 1 ? T('manyMatch').replace('{n}', matches.length) : '';
  }
}

document.getElementById('search-btn').onclick = searchSector;
document.getElementById('search-text').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { searchSector(); }
});
document.getElementById('reset-btn').onclick = function () {
  map.closePopup();
  map.fitBounds(rwandaBounds);
  document.getElementById('search-result').textContent = '';
};

// ---------- 9. "What should I grow here?" ----------
var selectedLayer = null;      // the sector the user chose last

function selectSector(layer) {
  selectedLayer = layer;
  updateAdvice();
  // Other features (weather, compare) listen for this event, so this file does not need to know them
  document.dispatchEvent(new CustomEvent('sectorselected', { detail: layer.feature.properties }));
}

function updateAdvice() {
  var box = document.getElementById('advice-body');
  if (!box || !selectedLayer) return;
  var p = selectedLayer.feature.properties;
  var ranked = rankCrops(p, currentSeason);
  var html = '<p class="advice-place"><b>' + esc(p.sector) + '</b> &middot; ' + esc(T('districtOf').replace('{d}', p.district)) +
    ' &middot; ' + p.elev.toLocaleString() + ' m &middot; ' + esc(seasonLong(currentSeason)) + '</p>';
  if (currentSeason === 'C') html += '<p class="note">' + esc(T('noteSeasonC')) + '</p>';
  html += '<ol class="rank">';
  for (var i = 0; i < 5; i++) {                   // the five best crops
    var cr = ranked[i];
    var sc = getScore(p, currentSeason, cr.id);
    var reason = T('reason_' + scoreReason(p, currentSeason, cr)) + '.';
    if (isPerennial(cr.id) && currentSeason !== 'year') reason += ' (' + T('wholeYearScore') + ')';
    if (cr.id === 'rice') reason += ' ' + T('noteRice');
    html += '<li>' +
      '<img src="images/' + cr.id + '.jpg" alt="' + esc(T('photoOf').replace('{c}', cropName(cr.id))) + '">' +
      '<div class="rank-text"><b>' + (i + 1) + '. ' + esc(cropName(cr.id)) + '</b>' +
      '<span>' + esc(reason) + '</span></div>' +
      '<div class="rank-score"><b>' + sc + '</b>' + classBadge(sc) + '</div>' +
      '</li>';
  }
  box.innerHTML = html + '</ol>';
}

// "Use my location": ask the browser only when the button is pressed
function sectorAt(lat, lng) {
  var found = null;
  var pt = turf.point([lng, lat]);                 // Turf uses GeoJSON order [lng, lat]
  sectorLayer.eachLayer(function (layer) {
    if (!found && turf.booleanPointInPolygon(pt, layer.feature)) found = layer;
  });
  return found;
}

var locateMarker = null;
document.getElementById('locate-btn').onclick = function () {
  var msg = document.getElementById('locate-msg');
  if (!navigator.geolocation) { msg.textContent = T('geoNone'); return; }
  msg.textContent = T('geoFinding');
  navigator.geolocation.getCurrentPosition(function (pos) {
    var lat = pos.coords.latitude, lng = pos.coords.longitude;
    var layer = sectorAt(lat, lng);
    if (!layer) { msg.textContent = T('geoOutside'); return; }
    msg.textContent = '';
    if (locateMarker) map.removeLayer(locateMarker);
    locateMarker = L.circleMarker([lat, lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#b4472c', fillOpacity: 1 }).addTo(map);
    map.fitBounds(layer.getBounds(), { maxZoom: 12, padding: [30, 30] });
    layer.openPopup([lat, lng]);
    selectSector(layer);
  }, function (err) {
    msg.textContent = err.code === 1 ? T('geoRefused') : T('geoFailed');
  }, { timeout: 10000 });
};

// ---------- 10. Language switch (English / Kinyarwanda) ----------
// Fixed page text has a data-i18n="key" attribute; the rest is drawn by the functions above.
function applyLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  var els = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < els.length; i++) els[i].textContent = T(els[i].getAttribute('data-i18n'));
  var ph = document.querySelectorAll('[data-i18n-placeholder]');
  for (var j = 0; j < ph.length; j++) ph[j].placeholder = T(ph[j].getAttribute('data-i18n-placeholder'));
  var langBtns = document.querySelectorAll('.lang-btn');
  for (var k = 0; k < langBtns.length; k++) {
    var on = langBtns[k].getAttribute('data-lang') === lang;
    langBtns[k].classList.toggle('active', on);
    langBtns[k].setAttribute('aria-pressed', on);
  }
  // Remember the choice for the next visit (may be blocked for file:// pages: that is fine)
  try { localStorage.setItem('hinga-lang', lang); } catch (e) { /* not saved */ }
  updateCropButtons();
  buildLayerControl();
  document.getElementById('search-result').textContent = '';
  if (currentSeason === 'C') document.getElementById('season-msg').textContent = T('seasonCMsg');
  selectCrop(currentCrop);   // redraws map, legend, card, advice and tells the other files
}
var langButtons = document.querySelectorAll('.lang-btn');
for (var lb = 0; lb < langButtons.length; lb++) {
  langButtons[lb].onclick = function () { applyLanguage(this.getAttribute('data-lang')); };
}
var savedLang = 'en';
try { savedLang = localStorage.getItem('hinga-lang') === 'rw' ? 'rw' : 'en'; } catch (e) { /* default English */ }

// ---------- 11. Page navigation (mobile menu and active link) ----------
var toggle = document.getElementById('nav-toggle');
var nav = document.getElementById('nav');
toggle.onclick = function () {
  var open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
};
var navLinks = nav.querySelectorAll('a');
for (var n = 0; n < navLinks.length; n++) {
  navLinks[n].addEventListener('click', function () { nav.classList.remove('open'); });
}

// Only the six main sections (not the cards inside the map section)
var sections = document.querySelectorAll('main > section[id]');
window.addEventListener('scroll', function () {
  var current = '';
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top < 120) { current = sections[i].id; }
  }
  for (var j = 0; j < navLinks.length; j++) {
    navLinks[j].classList.toggle('active', navLinks[j].getAttribute('href') === '#' + current);
  }
});

// ---------- 12. Start ----------
// Weather, compare and measure files load after this one and listen to 'viewchanged'.
// We start once all scripts have loaded, so they also get the first drawing.
window.addEventListener('DOMContentLoaded', function () { applyLanguage(savedLang); });
