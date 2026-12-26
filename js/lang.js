// =========================================================
// HINGA - all interface text in one place (js/lang.js)
// Loaded before the other scripts so every file can call T('key').
//
// en = English, rw = Kinyarwanda.
// Kinyarwanda crop names are NOT here: they come from data/crops.js ('kin').
// Lines marked "// CHECK" were written by a non-fluent speaker:
// a fluent Kinyarwanda speaker should read and correct them.
// The long report text of the page (introduction, findings...) stays in English.
// =========================================================

var LANG = {
  en: {
    // navigation and page buttons
    navIntro: 'Introduction',
    navObjectives: 'Objectives',
    navStudy: 'Study area',
    navMap: 'Interactive map',
    navFindings: 'Key findings',
    navMembers: 'Group members',
    exploreMap: 'Explore the map',
    mapTitle: 'Interactive map',

    // season switch
    farmingSeason: 'Farming season',
    season_year: 'Whole year',
    season_A: 'Season A',
    season_B: 'Season B',
    season_C: 'Season C',
    seasonMonths_A: 'Sep-Feb',
    seasonMonths_B: 'Mar-Jun',
    seasonMonths_C: 'Jul-Sep',
    seasonLong_year: 'Whole year',
    seasonLong_A: 'Season A (Sep-Feb)',
    seasonLong_B: 'Season B (Mar-Jun)',
    seasonLong_C: 'Season C (Jul-Sep)',
    now: 'now',
    seasonCMsg: 'Season C is dry. Season C normally needs irrigation or marshland, so rain-fed scores are close to 0.',

    // search and crop panel
    searchLabel: 'Search a sector',
    searchPlaceholder: 'Search a sector, e.g. Kinigi',
    search: 'Search',
    wholeCountry: 'Whole country',
    typeSector: 'Type a sector name.',
    notFound: 'Not found',
    manyMatch: '{n} sectors match: the first one is open',
    chooseCrop: 'Choose a crop',
    photoOf: 'Photo of {c}',
    optTemp: 'optimal temperature',
    absTemp: 'absolute temperature',
    optimal: 'optimal',
    absolute: 'absolute',
    rainYearLow: 'rain / year',
    rainSeasonLow: 'rain / season',
    rainSeasonCompared: 'rain (compared with season rain)',
    sectorsPerClass: 'Sectors per class, {s} (of {n})',

    // classes (always shown with the score number)
    class_high: 'High',
    class_mod: 'Moderate',
    class_marg: 'Marginal',
    class_low: 'Low',
    class_none: 'Not suitable',

    // notes
    notePerennial: 'This crop stays in the field for most or all of a year, so the whole-year score is shown.',
    noteRice: 'Usually irrigated; rain alone does not decide.',
    noteSeasonC: 'Season C normally needs irrigation or marshland.',
    starNote: 'whole-year score (crop stays more than one season)',
    wholeYearScore: 'whole-year score',

    // pop-ups and legend
    districtOf: '{d} District',
    prov_KigaliCity: 'Kigali City',
    prov_Northern: 'Northern Province',
    prov_Southern: 'Southern Province',
    prov_Eastern: 'Eastern Province',
    prov_Western: 'Western Province',
    elevationLow: 'elevation',
    meanTempShort: 'mean temp.',
    suitabilityOf: '{c} suitability',
    elevationM: 'Elevation (m)',
    districtBoundary: 'District boundary',
    climatePoint: 'Climate grid point',
    legend: 'Legend',
    legendEmpty: 'Switch a layer on to see its legend.',
    wettestMonth: 'wettest month',
    chartRain: 'rainfall (mm)',
    chartTemp: 'temperature (10-30 °C)',
    chartAria: 'Monthly rainfall and temperature',
    monthLetters: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],

    // layer control
    baseLight: 'Light grey (Esri)',
    baseTopo: 'Topographic',
    baseImagery: 'Satellite imagery (Esri)',
    layerSectors: 'Crop suitability by sector',
    layerDistricts: 'District boundaries',
    layerBorder: 'Rwanda border',
    layerElevation: 'Elevation (Copernicus DEM)',
    layerClimate: 'Climate grid points (NASA POWER)',

    // "What should I grow here?"
    adviceTitle: 'What should I grow here?',
    useLocation: 'Use my location',
    adviceEmpty: 'Click a sector on the map, search for one, or use your location to see its best crops for the chosen season.',
    reason_ideal: 'Temperature and rain are both in the ideal range',
    reason_rainHigh: 'Rain is above the ideal range',
    reason_rainTooHigh: 'Rain is above the limit the crop can stand',
    reason_rainLow: 'Rain is below the ideal range',
    reason_rainTooLow: 'Rain is below the limit the crop needs',
    reason_tempHigh: 'Warmer than the ideal range',
    reason_tempTooHigh: 'Too warm for this crop',
    reason_tempLow: 'Cooler than the ideal range',
    reason_tempTooLow: 'Too cold for this crop',
    geoNone: 'Your browser cannot share its location.',
    geoFinding: 'Finding your location...',
    geoOutside: 'Your location is outside Rwanda, so there is no sector to show.',
    geoRefused: 'Location permission was refused. You can still click a sector on the map.',
    geoFailed: 'Your location could not be found. You can still click a sector on the map.',

    // weather
    weatherTitle: "This week's weather",
    weatherEmpty: 'Choose a sector to see the live 7-day forecast for it.',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weatherLoading: 'Loading the 7-day forecast for',
    weatherNext7: 'next 7 days',
    weatherError: 'Weather is unavailable. Check your connection.',
    heavyRain: 'Heavy rain expected',
    noHeavyRain: 'No day reaches',
    projectThreshold: 'project threshold',
    weatherLegend: 'Rain per day and low / high temperature',

    // compare
    compareTitle: 'Compare two sectors',
    sectorA: 'Sector A',
    sectorB: 'Sector B',
    clickFirst: 'Click a sector on the map first',
    chooseSector: 'Choose a sector...',
    district: 'District',
    elevation: 'Elevation',
    meanTemp: 'Mean temperature',
    rainYear: 'Rain / year',
    rainSeason: 'Rain / season',
    topCrops: 'Top 3 crops',
    useOnMap: 'Use',

    // measure
    measureStart: 'Measure',
    measureStop: 'Stop measuring',
    measureHelp: 'Click points on the map. Two points give a distance, three or more an area.',
    distance: 'Distance',
    area: 'Area',
    clear: 'Clear',
    measureNote: 'Approximate result, not for legal survey use.'
  },

  rw: {
    navIntro: 'Intangiriro',
    navObjectives: 'Intego',
    navStudy: 'Aho ubushakashatsi bwakorewe',          // CHECK
    navMap: 'Ikarita',
    navFindings: 'Ibyavuye mu bushakashatsi',
    navMembers: 'Abagize itsinda',
    exploreMap: 'Reba ikarita',
    mapTitle: 'Ikarita',

    farmingSeason: "Igihembwe cy'ihinga",
    season_year: 'Umwaka wose',
    season_A: 'Igihembwe A',
    season_B: 'Igihembwe B',
    season_C: 'Igihembwe C',
    seasonMonths_A: 'Nze-Gas',                          // CHECK (Nzeri - Gashyantare)
    seasonMonths_B: 'Wer-Kam',                          // CHECK (Werurwe - Kamena)
    seasonMonths_C: 'Nya-Nze',                          // CHECK (Nyakanga - Nzeri)
    seasonLong_year: 'Umwaka wose',
    seasonLong_A: 'Igihembwe A (Nzeri-Gashyantare)',
    seasonLong_B: 'Igihembwe B (Werurwe-Kamena)',
    seasonLong_C: 'Igihembwe C (Nyakanga-Nzeri)',
    now: 'ubu',                                         // CHECK
    seasonCMsg: "Igihembwe C ni icy'izuba. Gisanzwe gikenera kuhira cyangwa igishanga, bityo amanota ashingiye ku mvura yonyine ari hafi ya 0.", // CHECK

    searchLabel: 'Shakisha umurenge',
    searchPlaceholder: 'Shakisha umurenge, urugero: Kinigi',
    search: 'Shakisha',
    wholeCountry: 'Igihugu cyose',
    typeSector: "Andika izina ry'umurenge.",
    notFound: 'Ntibibonetse',                           // CHECK
    manyMatch: 'Imirenge {n} irahuye: uwa mbere ni wo ufunguye', // CHECK
    chooseCrop: 'Hitamo igihingwa',
    photoOf: 'Ifoto ya {c}',                            // CHECK
    optTemp: 'ubushyuhe bukwiye',                       // CHECK
    absTemp: 'ubushyuhe ntarengwa',                     // CHECK
    optimal: 'bikwiye:',                                // CHECK
    absolute: 'ntarengwa:',                             // CHECK
    rainYearLow: 'imvura / umwaka',
    rainSeasonLow: 'imvura / igihembwe',
    rainSeasonCompared: "imvura (igereranyijwe n'iy'igihembwe)", // CHECK
    sectorsPerClass: 'Imirenge kuri buri cyiciro, {s} (kuri {n})', // CHECK

    class_high: 'Bikwiye cyane',                         // CHECK
    class_mod: 'Bikwiye ugereranyije',                   // CHECK
    class_marg: 'Bikwiye gake',                          // CHECK
    class_low: 'Bikwiye buke cyane',                     // CHECK
    class_none: 'Ntibikwiye',                            // CHECK

    notePerennial: "Iki gihingwa kimara hafi umwaka wose mu murima, bityo hagaragazwa amanota y'umwaka wose.", // CHECK
    noteRice: 'Akenshi umuceri uruhirwa; imvura yonyine si yo igena.', // CHECK
    noteSeasonC: 'Igihembwe C gisanzwe gikenera kuhira cyangwa igishanga.', // CHECK
    starNote: "amanota y'umwaka wose (igihingwa kirenza igihembwe kimwe)", // CHECK
    wholeYearScore: "amanota y'umwaka wose",             // CHECK

    districtOf: 'Akarere ka {d}',
    prov_KigaliCity: 'Umujyi wa Kigali',
    prov_Northern: "Intara y'Amajyaruguru",
    prov_Southern: "Intara y'Amajyepfo",
    prov_Eastern: "Intara y'Iburasirazuba",
    prov_Western: "Intara y'Iburengerazuba",
    elevationLow: 'ubutumburuke',
    meanTempShort: 'ubushyuhe (ikigereranyo)',           // CHECK
    suitabilityOf: '{c}: aho bikwiye',                   // CHECK
    elevationM: 'Ubutumburuke (m)',
    districtBoundary: "Imbibi z'akarere",
    climatePoint: "Akadomo k'ikirere",                   // CHECK
    legend: 'Ibisobanuro',                               // CHECK
    legendEmpty: 'Fungura urwego kugira ngo ubone ibisobanuro byarwo.', // CHECK
    wettestMonth: 'ukwezi kugwamo imvura nyinshi',       // CHECK
    chartRain: 'imvura (mm)',
    chartTemp: 'ubushyuhe (10-30 °C)',
    chartAria: "Imvura n'ubushyuhe bya buri kwezi",      // CHECK
    monthLetters: ['M', 'G', 'W', 'M', 'G', 'K', 'N', 'K', 'N', 'U', 'U', 'U'],

    baseLight: "Ikarita y'ibara ry'ivu (Esri)",          // CHECK
    baseTopo: "Ikarita y'imiterere y'ubutaka",           // CHECK
    baseImagery: "Amafoto y'icyogajuru (Esri)",          // CHECK
    layerSectors: 'Aho ibihingwa bikwiye ku murenge',    // CHECK
    layerDistricts: "Imbibi z'uturere",
    layerBorder: "Imbibi z'u Rwanda",
    layerElevation: 'Ubutumburuke (Copernicus DEM)',
    layerClimate: "Uduce tw'ikirere (NASA POWER)",       // CHECK

    adviceTitle: 'Nahinga iki hano?',
    useLocation: 'Koresha aho ndi',                      // CHECK
    adviceEmpty: 'Kanda ku murenge ku ikarita, uwushakishe, cyangwa ukoreshe aho uri kugira ngo ubone ibihingwa bikwiye muri icyo gihembwe.', // CHECK
    reason_ideal: "Ubushyuhe n'imvura biri ku rugero rwiza", // CHECK
    reason_rainHigh: 'Imvura irenze urugero rwiza',      // CHECK
    reason_rainTooHigh: 'Imvura irenze iyo igihingwa cyihanganira', // CHECK
    reason_rainLow: "Imvura iri munsi y'urugero rwiza",  // CHECK
    reason_rainTooLow: 'Imvura ni nke cyane kuri iki gihingwa', // CHECK
    reason_tempHigh: 'Harashyushye kurusha urugero rwiza', // CHECK
    reason_tempTooHigh: 'Harashyushye cyane kuri iki gihingwa', // CHECK
    reason_tempLow: 'Harakonje kurusha urugero rwiza',   // CHECK
    reason_tempTooLow: 'Harakonje cyane kuri iki gihingwa', // CHECK
    geoNone: 'Mushakisha wawe ntishobora kugaragaza aho uri.', // CHECK
    geoFinding: 'Turimo gushaka aho uri...',             // CHECK
    geoOutside: "Uri hanze y'u Rwanda, nta murenge wo kwerekana.", // CHECK
    geoRefused: 'Wanze gutanga aho uri. Ushobora gukanda ku murenge ku ikarita.', // CHECK
    geoFailed: 'Aho uri ntihabonetse. Ushobora gukanda ku murenge ku ikarita.', // CHECK

    weatherTitle: "Iteganyagihe ry'iki cyumweru",
    weatherEmpty: "Hitamo umurenge urebe iteganyagihe ry'iminsi 7.", // CHECK
    days: ['Cyu', 'Mbe', 'Kab', 'Gat', 'Kan', 'Gnu', 'Gnd'], // CHECK (Ku cyumweru, Kuwa mbere ... Kuwa gatandatu)
    months: ['Mut', 'Gas', 'Wer', 'Mat', 'Gic', 'Kam', 'Nya', 'Kan', 'Nze', 'Ukw', 'Ugu', 'Uku'], // CHECK
    weatherLoading: "Turimo gushaka iteganyagihe ry'iminsi 7 rya", // CHECK
    weatherNext7: 'iminsi 7 iri imbere',
    weatherError: 'Iteganyagihe ntiriboneka. Reba niba ufite interineti.', // CHECK
    heavyRain: 'Hateganyijwe imvura nyinshi',
    noHeavyRain: 'Nta munsi ugeza kuri',                 // CHECK
    projectThreshold: "urugero rw'uyu mushinga",         // CHECK
    weatherLegend: "Imvura ya buri munsi n'ubushyuhe bwo hasi / bwo hejuru", // CHECK

    compareTitle: 'Gereranya imirenge ibiri',
    sectorA: 'Umurenge A',
    sectorB: 'Umurenge B',
    clickFirst: 'Banza ukande ku murenge ku ikarita',    // CHECK
    chooseSector: 'Hitamo umurenge...',
    district: 'Akarere',
    elevation: 'Ubutumburuke',
    meanTemp: 'Ubushyuhe (ikigereranyo)',                // CHECK
    rainYear: 'Imvura / umwaka',
    rainSeason: 'Imvura / igihembwe',
    topCrops: 'Ibihingwa 3 bya mbere',                   // CHECK
    useOnMap: 'Koresha',

    measureStart: 'Gupima',
    measureStop: 'Hagarika gupima',
    measureHelp: 'Kanda ku ikarita. Utudomo tubiri dutanga intera, dutatu cyangwa kurenza dutanga ubuso.', // CHECK
    distance: 'Intera',
    area: 'Ubuso',
    clear: 'Siba',
    measureNote: "Igipimo cyegereranyije, ntigikoreshwa mu gupima ubutaka byemewe n'amategeko." // CHECK
  }
};

var currentLang = 'en';

// Return the text for a key in the chosen language (English if it is missing)
function T(key) {
  var t = LANG[currentLang][key];
  return t !== undefined ? t : LANG.en[key];
}
