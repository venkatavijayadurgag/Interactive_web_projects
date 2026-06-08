// Interactive World Population Explorer
// Leaflet powers the map, REST Countries provides details, and Nominatim helps identify clicked locations.

const searchForm = document.getElementById("searchForm");
const countrySearch = document.getElementById("countrySearch");
const searchButton = document.getElementById("searchButton");
const statusBox = document.getElementById("status");
const emptyState = document.getElementById("emptyState");
const countryDetails = document.getElementById("countryDetails");
const flag = document.getElementById("flag");
const officialName = document.getElementById("officialName");
const countryName = document.getElementById("countryName");
const population = document.getElementById("population");
const capital = document.getElementById("capital");
const region = document.getElementById("region");
const coordinates = document.getElementById("coordinates");

const REST_COUNTRIES_BASE = "https://restcountries.com/v3.1";
const REST_FIELDS = "name,population,capital,region,flags,latlng,cca2,cca3";

let activeMarker = null;

// Create the Leaflet map at the requested default center and zoom.
const map = L.map("map", {
  center: [20, 0],
  zoom: 2,
  minZoom: 2,
  maxZoom: 18,
  worldCopyJump: true,
  zoomControl: true
});

// Add dark CartoDB tiles based on OpenStreetMap data.
L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
  subdomains: "abcd",
  maxZoom: 19
}).addTo(map);

// Keep number formatting readable for large populations.
function formatPopulation(value) {
  return Number(value || 0).toLocaleString("en-US");
}

// Standardize status updates and the loading animation.
function setStatus(message, isLoading = false) {
  statusBox.textContent = message;
  statusBox.classList.toggle("loading", isLoading);
}

// Fetch JSON with a timeout so slow APIs do not leave the UI stuck.
async function fetchJson(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch (error) {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

// Search REST Countries by name and prefer an exact common-name match when available.
async function getCountryByName(query) {
  const url = `${REST_COUNTRIES_BASE}/name/${encodeURIComponent(query)}?fields=${REST_FIELDS}`;
  const matches = await fetchJson(url);

  if (!Array.isArray(matches) || matches.length === 0) {
    return null;
  }

  const normalizedQuery = query.trim().toLowerCase();
  return matches.find((country) => country.name?.common?.toLowerCase() === normalizedQuery) || matches[0];
}

// Load one country from its ISO alpha code, used after reverse geocoding a map click.
async function getCountryByCode(code) {
  if (!code) {
    return null;
  }

  const url = `${REST_COUNTRIES_BASE}/alpha/${encodeURIComponent(code)}?fields=${REST_FIELDS}`;
  const result = await fetchJson(url);
  return Array.isArray(result) ? result[0] : result;
}

// Ask Nominatim which country contains a clicked latitude and longitude.
async function getCountryCodeFromPoint(lat, lng) {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat: String(lat),
    lon: String(lng),
    zoom: "3",
    addressdetails: "1",
    "accept-language": "en"
  });

  const result = await fetchJson(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`);
  return result?.address?.country_code?.toUpperCase() || null;
}

// Fill the details panel and reveal it with the CSS animation.
function renderCountry(country) {
  const name = country.name?.common || "Unknown country";
  const official = country.name?.official || name;
  const coords = Array.isArray(country.latlng) ? country.latlng : [];
  const countryCapital = Array.isArray(country.capital) && country.capital.length > 0
    ? country.capital.join(", ")
    : "Not listed";

  emptyState.hidden = true;
  countryDetails.hidden = false;

  flag.src = country.flags?.svg || country.flags?.png || "";
  flag.alt = `${name} flag`;
  officialName.textContent = official;
  countryName.textContent = name;
  population.textContent = formatPopulation(country.population);
  capital.textContent = countryCapital;
  region.textContent = country.region || "Not listed";
  coordinates.textContent = coords.length === 2
    ? `${coords[0].toFixed(3)}, ${coords[1].toFixed(3)}`
    : "Not listed";
}

// Place one active marker and let marker clicks reopen the same details.
function placeCountryMarker(country) {
  const coords = Array.isArray(country.latlng) ? country.latlng : [];
  if (coords.length !== 2) {
    return;
  }

  const name = country.name?.common || "Country";

  if (activeMarker) {
    activeMarker.remove();
  }

  activeMarker = L.marker(coords, {
    title: name
  }).addTo(map);

  activeMarker
    .bindPopup(`<strong>${name}</strong><br>Population: ${formatPopulation(country.population)}`)
    .openPopup();

  activeMarker.on("click", () => {
    renderCountry(country);
    setStatus(`Showing ${name}.`);
  });
}

// Show a searched or clicked country, animate to it, and add a marker.
function showCountry(country, zoom = 5) {
  const coords = Array.isArray(country.latlng) ? country.latlng : [];
  const name = country.name?.common || "this country";

  renderCountry(country);
  placeCountryMarker(country);
  setStatus(`Showing ${name}.`);

  if (coords.length === 2) {
    map.flyTo(coords, zoom, {
      animate: true,
      duration: 1.2
    });
  }
}

// Handle user searches with helpful loading and error states.
async function handleSearch(event) {
  event.preventDefault();

  const query = countrySearch.value.trim();
  if (!query) {
    setStatus("Type a country name first.");
    countrySearch.focus();
    return;
  }

  searchButton.disabled = true;
  setStatus(`Searching for ${query}...`, true);

  const country = await getCountryByName(query);

  searchButton.disabled = false;

  if (!country) {
    setStatus(`No country found for "${query}". Try another spelling.`);
    return;
  }

  showCountry(country, 5);
}

// Map clicks use reverse geocoding first, then REST Countries for the full details.
async function handleMapClick(event) {
  const { lat, lng } = event.latlng;

  setStatus("Locating country from map click...", true);

  const code = await getCountryCodeFromPoint(lat, lng);
  if (!code) {
    setStatus("No country found at that point. Try clicking on land.");
    return;
  }

  const country = await getCountryByCode(code);
  if (!country) {
    setStatus("Country located, but details could not be loaded.");
    return;
  }

  showCountry(country, Math.max(map.getZoom(), 4));
}

// Wire up the search form and interactive map click behavior.
searchForm.addEventListener("submit", handleSearch);
map.on("click", handleMapClick);

// Invalidate the map size after the page loads so Live Server renders Leaflet correctly.
window.addEventListener("load", () => {
  window.setTimeout(() => {
    map.invalidateSize();
  }, 150);
});
