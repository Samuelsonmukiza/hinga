// =========================================================
// HINGA - distance and area measurement (js/measure.js)
// Loaded after js/app.js. Uses the local Turf.js library (js/lib/turf.min.js).
//
// Why Turf: it measures on the curved Earth from longitude/latitude.
// Measuring from screen pixels would be wrong, because the size of a pixel
// on the ground changes with the zoom level and the map projection.
// =========================================================

var measuring = false;      // true while the user is adding points
var measurePoints = [];     // clicked points, as Leaflet [lat, lng]
var measureLayer = L.layerGroup().addTo(map);

// ---------- 1. A small control on the map ----------
var measureControl = L.control({ position: 'topleft' });
measureControl.onAdd = function () {
  var div = L.DomUtil.create('div', 'measure-box leaflet-bar');
  div.innerHTML =
    '<button type="button" id="measure-btn" aria-pressed="false"></button>' +
    '<div id="measure-panel" hidden>' +
      '<p id="measure-help"></p>' +
      '<p class="measure-out"><span id="measure-dist-label"></span> <b id="measure-dist">0 km</b></p>' +
      '<p class="measure-out"><span id="measure-area-label"></span> <b id="measure-area">-</b></p>' +
      '<button type="button" id="measure-clear"></button>' +
      '<p class="measure-note" id="measure-note"></p>' +
    '</div>';
  // Clicks on the panel must not reach the map (they would add a point)
  L.DomEvent.disableClickPropagation(div);
  L.DomEvent.disableScrollPropagation(div);
  return div;
};
measureControl.addTo(map);

// Write the texts (called again when the language changes)
function measureTexts() {
  document.getElementById('measure-btn').textContent = measuring ? T('measureStop') : T('measureStart');
  document.getElementById('measure-help').textContent = T('measureHelp');
  document.getElementById('measure-dist-label').textContent = T('distance') + ':';
  document.getElementById('measure-area-label').textContent = T('area') + ':';
  document.getElementById('measure-clear').textContent = T('clear');
  document.getElementById('measure-note').textContent = T('measureNote');
}

// ---------- 2. Calculate and draw ----------
function updateMeasure() {
  measureLayer.clearLayers();
  // Turf works in GeoJSON order [lng, lat], Leaflet in [lat, lng]: swap here
  var coords = measurePoints.map(function (p) { return [p[1], p[0]]; });

  measurePoints.forEach(function (p) {
    L.circleMarker(p, { radius: 5, color: '#fff', weight: 2, fillColor: '#b4472c', fillOpacity: 1, interactive: false })
      .addTo(measureLayer);
  });

  var km = 0;
  if (coords.length >= 2) {
    km = turf.length(turf.lineString(coords), { units: 'kilometers' });
    L.polyline(measurePoints, { color: '#b4472c', weight: 3, interactive: false }).addTo(measureLayer);
  }
  var areaText = '-';
  if (coords.length >= 3) {
    // A polygon must end where it starts
    var ring = coords.concat([coords[0]]);
    var hectares = turf.area(turf.polygon([ring])) / 10000;   // m2 -> ha
    areaText = hectares.toLocaleString(undefined, { maximumFractionDigits: hectares < 10 ? 2 : 0 }) + ' ha';
    L.polygon(measurePoints, { color: '#b4472c', weight: 1, dashArray: '4 4', fillOpacity: 0.12, interactive: false })
      .addTo(measureLayer);
  }
  document.getElementById('measure-dist').textContent =
    km.toLocaleString(undefined, { maximumFractionDigits: km < 10 ? 2 : 1 }) + ' km';
  document.getElementById('measure-area').textContent = areaText;
}

// ---------- 3. Start, stop and clear ----------
function setMeasuring(on) {
  measuring = on;
  var btn = document.getElementById('measure-btn');
  btn.setAttribute('aria-pressed', on);
  btn.classList.toggle('active', on);
  document.getElementById('measure-panel').hidden = !on && measurePoints.length === 0;
  // The CSS class makes the sectors ignore clicks, so no pop-up opens while measuring
  map.getContainer().classList.toggle('measuring', on);
  if (on) { map.closePopup(); map.doubleClickZoom.disable(); } else { map.doubleClickZoom.enable(); }
  measureTexts();
}

document.getElementById('measure-btn').onclick = function () { setMeasuring(!measuring); };
document.getElementById('measure-clear').onclick = function () {
  measurePoints = [];
  updateMeasure();
  if (!measuring) document.getElementById('measure-panel').hidden = true;
};

map.on('click', function (e) {
  if (!measuring) return;
  measurePoints.push([e.latlng.lat, e.latlng.lng]);
  updateMeasure();
});

measureTexts();
document.addEventListener('viewchanged', measureTexts);
