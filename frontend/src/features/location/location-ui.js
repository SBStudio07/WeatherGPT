import { readSavedLocation, requestLocation } from './location-service.js';

const errorMessages = { 1: 'Location permission denied', 2: 'Location unavailable', 3: 'Location request timed out' };

export function setupLocation() {
  const button = document.querySelector('#location-button');
  const label = document.querySelector('#location-name');
  if (!button || !label) return;
  const saved = readSavedLocation();
  if (saved?.placeName) label.textContent = saved.placeName;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const location = await requestLocation((message) => { label.textContent = message; });
      label.textContent = location.placeName;
      button.title = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)} - accuracy about ${location.accuracy} metres`;
    } catch (error) {
      label.textContent = errorMessages[error.code] || error.message || 'Could not get location';
    } finally { button.disabled = false; }
  });
}
