// =========================================================
// HINGA - live 7-day weather (js/weather.js)
// Loaded after js/app.js. When a sector is chosen, app.js sends a
// 'sectorselected' event; we then ask Open-Meteo (free, no API key)
// for the forecast at the sector's centre point.
// If the internet is off, only this card shows a message: the map keeps working.
// =========================================================

// A day with this much rain (mm) or more gets an alert.
// It is our own project threshold, not an official warning level.
var HEAVY_RAIN_MM = 20;

// Each request gets a number. If the user clicks another sector before the
// first answer arrives, the older answer has an old number and is ignored.
var weatherRequestId = 0;

function weatherUrl(lat, lng) {
  return 'https://api.open-meteo.com/v1/forecast' +
    '?latitude=' + lat.toFixed(4) + '&longitude=' + lng.toFixed(4) +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_sum' +
    '&timezone=Africa%2FKigali&forecast_days=7';
}

// "2026-12-27" -> { day: "Sun", date: "27 Dec" }. We build the date from its parts
// so the browser's own time zone cannot move it to the day before.
function dayParts(isoDate) {
  var d = isoDate.split('-');
  var date = new Date(+d[0], +d[1] - 1, +d[2]);
  return { day: T('days')[date.getDay()], date: date.getDate() + ' ' + T('months')[date.getMonth()] };
}
function dayLabel(isoDate) { var p = dayParts(isoDate); return p.day + ' ' + p.date; }

var lastWeather = null;   // last answer, kept so we can redraw it in the other language

function showWeather(props) {
  var body = document.getElementById('weather-body');
  var myId = ++weatherRequestId;
  lastWeather = null;

  body.innerHTML = '<p class="loading"><span class="spinner" aria-hidden="true"></span>' +
    esc(T('weatherLoading')) + ' ' + esc(props.sector) + '...</p>';

  fetch(weatherUrl(props.centre.lat, props.centre.lng))
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (data) {
      if (myId !== weatherRequestId) return;      // an older answer: ignore it
      lastWeather = { props: props, data: data };
      renderWeather(props, data);
    })
    .catch(function () {
      if (myId !== weatherRequestId) return;
      lastWeather = { failed: true };
      showWeatherError();
    });
}

function showWeatherError() {
  document.getElementById('weather-body').innerHTML = '<p class="weather-error">' + esc(T('weatherError')) + '</p>';
}

// Draw the 7 day cards and the heavy-rain alert
function renderWeather(props, data) {
  var body = document.getElementById('weather-body');
  var d = data.daily;
  var cards = '', heavy = [];
  for (var i = 0; i < d.time.length; i++) {
    var rain = d.precipitation_sum[i];
    var isHeavy = rain !== null && rain >= HEAVY_RAIN_MM;
    if (isHeavy) heavy.push(dayLabel(d.time[i]));
    cards += '<li class="day' + (isHeavy ? ' heavy' : '') + '">' +
      '<b>' + esc(dayParts(d.time[i]).day) + '</b><small>' + esc(dayParts(d.time[i]).date) + '</small>' +
      '<span class="rain">' + (rain === null ? '-' : rain.toFixed(1)) + ' mm</span>' +
      '<span class="temps">' + Math.round(d.temperature_2m_min[i]) + '&deg; / ' +
      Math.round(d.temperature_2m_max[i]) + '&deg;C</span>' +
      '</li>';
  }
  var alert = heavy.length
    ? '<p class="rain-alert" role="alert">&#9888; ' + esc(T('heavyRain')) + ' (' + HEAVY_RAIN_MM + ' mm, ' +
      esc(T('projectThreshold')) + '): ' + esc(heavy.join(', ')) + '</p>'
    : '<p class="rain-ok">' + esc(T('noHeavyRain')) + ' ' + HEAVY_RAIN_MM + ' mm (' + esc(T('projectThreshold')) + ').</p>';
  body.innerHTML =
    '<p class="advice-place"><b>' + esc(props.sector) + '</b> &middot; ' + esc(T('weatherNext7')) + '</p>' +
    '<ol class="days">' + cards + '</ol>' + alert +
    '<p class="credit">' + esc(T('weatherLegend')) + ' &middot; ' +
    'Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0)</p>';
}

document.addEventListener('sectorselected', function (e) { showWeather(e.detail); });
// When the language changes, redraw the last forecast without asking Open-Meteo again
document.addEventListener('viewchanged', function () {
  if (!lastWeather) return;
  if (lastWeather.failed) showWeatherError(); else renderWeather(lastWeather.props, lastWeather.data);
});
