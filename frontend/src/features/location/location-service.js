const STORAGE_KEY = 'weatherGptUserLocation';
const REVERSE_GEOCODE_URL = 'https://nominatim.openstreetmap.org/reverse';

export function readSavedLocation() {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY)); } catch { return null; }
}

function nearby(first, second) {
  return first && second && Math.abs(first.latitude - second.latitude) < 0.001 && Math.abs(first.longitude - second.longitude) < 0.001;
}

function formatPlace(address) {
  const locality = address.village || address.town || address.city || address.municipality || address.hamlet || address.suburb || address.county;
  return [locality, address.state, address.country].filter(Boolean).join(', ');
}

async function reverseGeocode(latitude, longitude) {
  const url = new URL(REVERSE_GEOCODE_URL);
  url.search = new URLSearchParams({ lat: latitude, lon: longitude, format: 'jsonv2', zoom: '10', addressdetails: '1' });
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Reverse geocoding failed');
  const data = await response.json();
  return formatPlace(data.address || {}) || data.display_name;
}

export async function requestLocation(onStatus) {
  if (!navigator.geolocation) throw new Error('Location is not supported by this browser');
  onStatus('Finding your location...');
  const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }));
  const location = { latitude: position.coords.latitude, longitude: position.coords.longitude, accuracy: Math.round(position.coords.accuracy), capturedAt: new Date().toISOString() };
  const previous = readSavedLocation();
  try { location.placeName = nearby(location, previous) && previous.placeName ? previous.placeName : await reverseGeocode(location.latitude, location.longitude); }
  catch { location.placeName = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`; }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(location));
  return location;
}
