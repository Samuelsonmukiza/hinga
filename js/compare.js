// =========================================================
// HINGA - compare two sectors (js/compare.js)
// Loaded after js/app.js. The user picks sector A and sector B, from the
// lists or from the map, and sees their climate and best crops side by side
// for the chosen season.
// =========================================================

var compareIds = { a: null, b: null };   // sector ids chosen in each column
var lastClicked = null;                   // last sector chosen on the map

// Find a sector's properties by its id
var sectorById = {};
hingaSectors.features.forEach(function (f) { sectorById[f.properties.id] = f.properties; });

// Fill both lists with every sector, sorted by name
(function fillLists() {
  var items = hingaSectors.features.map(function (f) { return f.properties; });
  items.sort(function (x, y) { return (x.sector + x.district).localeCompare(y.sector + y.district); });
  var html = '<option value="">' + esc(T('chooseSector')) + '</option>';
  items.forEach(function (p) {
    html += '<option value="' + p.id + '">' + esc(p.sector + ' (' + p.district + ')') + '</option>';
  });
  document.getElementById('cmp-a').innerHTML = html;
  document.getElementById('cmp-b').innerHTML = html;
})();

function compareColumn(p) {
  if (!p) return { head: '-', rows: ['-', '-', '-', '-', '-'] };
  var clim = p.climate[currentSeason];
  var top = rankCrops(p, currentSeason).slice(0, 3).map(function (cr) {
    var sc = getScore(p, currentSeason, cr.id);
    return '<li>' + esc(cropName(cr.id)) + ' <b>' + sc + '</b> <span class="cls-word" style="border-color:' +
      getClass(sc).color + '">' + esc(classLabel(sc)) + '</span></li>';
  }).join('');
  return {
    head: esc(p.sector),
    rows: [
      esc(p.district),
      p.elev.toLocaleString() + ' m',
      clim.temp + ' &deg;C',
      clim.rain.toLocaleString() + ' mm',
      '<ol class="cmp-top">' + top + '</ol>'
    ]
  };
}

function updateCompare() {
  var a = compareColumn(sectorById[compareIds.a]);
  var b = compareColumn(sectorById[compareIds.b]);
  var labels = [T('district'), T('elevation'), T('meanTemp'),
                currentSeason === 'year' ? T('rainYear') : T('rainSeason'), T('topCrops')];
  var html = '<table class="data-table cmp-table"><caption>' +
    esc(seasonLong(currentSeason)) + '</caption><thead><tr><th scope="col"></th>' +
    '<th scope="col">A: ' + a.head + '</th><th scope="col">B: ' + b.head + '</th></tr></thead><tbody>';
  for (var i = 0; i < labels.length; i++) {
    html += '<tr><th scope="row">' + esc(labels[i]) + '</th><td>' + a.rows[i] + '</td><td>' + b.rows[i] + '</td></tr>';
  }
  document.getElementById('cmp-result').innerHTML = html + '</tbody></table>';
}

// Choosing in a list
['a', 'b'].forEach(function (slot) {
  document.getElementById('cmp-' + slot).onchange = function () {
    compareIds[slot] = this.value ? +this.value : null;
    updateCompare();
  };
  // "Use the sector chosen on the map"
  document.getElementById('cmp-use-' + slot).onclick = function () {
    if (!lastClicked) return;
    compareIds[slot] = lastClicked.id;
    document.getElementById('cmp-' + slot).value = lastClicked.id;
    updateCompare();
  };
});

// Text of the two "use" buttons and of the first line of the lists
function compareTexts() {
  ['a', 'b'].forEach(function (slot) {
    var btn = document.getElementById('cmp-use-' + slot);
    btn.disabled = !lastClicked;
    btn.textContent = lastClicked ? T('useOnMap') + ': ' + lastClicked.sector : T('clickFirst');
    document.getElementById('cmp-' + slot).options[0].textContent = T('chooseSector');
  });
}

// Remember the sector clicked on the map, and enable the "use" buttons
document.addEventListener('sectorselected', function (e) {
  lastClicked = e.detail;
  compareTexts();
});

// Redraw when the season or the language changes
document.addEventListener('viewchanged', function () { compareTexts(); updateCompare(); });
