const weatherForm = document.querySelector('#weather-form');
const questionInput = document.querySelector('#weather-question');
const answer = document.querySelector('#weather-answer');
const menuButton = document.querySelector('#menu-button');
const sidebar = document.querySelector('.sidebar');
const locationButton = document.querySelector('#location-button');
const locationName = document.querySelector('#location-name');
const locationButtonDefaultLabel = locationName.textContent;
const reverseGeocodeEndpoint = 'https://nominatim.openstreetmap.org/reverse';

const answers = {
  rain: 'Rain is possible in the late afternoon, with the highest chance between 4 PM and 8 PM. Carry an umbrella if you are travelling.',
  alert: 'A moderate thunderstorm watch is active for New Delhi this evening. Avoid open areas if lightning begins.',
  default: 'New Delhi is currently partly cloudy at 32°C. The next few hours are warm, with a chance of rain later this evening.'
};

function answerQuestion(question) {
  const normalized = question.toLowerCase();
  const response = normalized.includes('rain') || normalized.includes('umbrella')
    ? answers.rain
    : normalized.includes('alert') || normalized.includes('warning')
      ? answers.alert
      : answers.default;

  answer.textContent = `WeatherGPT: ${response}`;
  answer.classList.add('visible');
}

weatherForm.addEventListener('submit', (event) => {
  event.preventDefault();
  answerQuestion(questionInput.value.trim());
});

document.querySelectorAll('[data-prompt]').forEach((button) => {
  button.addEventListener('click', () => {
    questionInput.value = button.dataset.prompt;
    answerQuestion(button.dataset.prompt);
  });
});

menuButton.addEventListener('click', () => sidebar.classList.toggle('open'));

function showLocationMessage(message) {
  locationName.textContent = message;
}

function getStoredUserLocation() {
  try {
    return JSON.parse(sessionStorage.getItem('weatherGptUserLocation'));
  } catch {
    return null;
  }
}

function coordinatesAreNearby(first, second) {
  return first && second
    && Math.abs(first.latitude - second.latitude) < 0.001
    && Math.abs(first.longitude - second.longitude) < 0.001;
}

function formatPlaceName(address) {
  const locality = address.village || address.town || address.city || address.municipality
    || address.hamlet || address.suburb || address.city_district || address.county;
  return [locality, address.state, address.country].filter(Boolean).join(', ');
}

async function getPlaceName(latitude, longitude) {
  const requestUrl = new URL(reverseGeocodeEndpoint);
  requestUrl.search = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    format: 'jsonv2',
    zoom: '10',
    addressdetails: '1'
  }).toString();

  const response = await fetch(requestUrl, {
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) throw new Error('Reverse geocoding failed');

  const data = await response.json();
  return formatPlaceName(data.address || '') || data.display_name;
}

async function saveUserLocation(position) {
  const userLocation = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: Math.round(position.coords.accuracy),
    capturedAt: new Date().toISOString()
  };

  const previousLocation = getStoredUserLocation();
  let placeName = previousLocation?.placeName;

  if (!coordinatesAreNearby(userLocation, previousLocation) || !placeName) {
    showLocationMessage('Finding your place…');

    try {
      placeName = await getPlaceName(
        userLocation.latitude,
        userLocation.longitude
      );
    } catch {
      placeName = `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`;
    }
  }

  userLocation.placeName = placeName;
  sessionStorage.setItem('weatherGptUserLocation', JSON.stringify(userLocation));

  showLocationMessage(placeName);
  locationButton.title = `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)} · accuracy about ${userLocation.accuracy} metres`;
  locationButton.setAttribute('aria-label', `Current location: ${placeName}`);
}

function handleLocationError(error) {
  const messages = {
    1: 'Location permission denied',
    2: 'Location unavailable',
    3: 'Location request timed out'
  };

  showLocationMessage(messages[error.code] || 'Could not get location');
  locationButton.title = 'Select this button to try again';
  locationButton.setAttribute(
    'aria-label',
    `${locationName.textContent}. Try location again`
  );
}

function requestUserLocation() {
  if (!navigator.geolocation) {
    showLocationMessage('Location is not supported');
    locationButton.title = 'Your browser does not support location access';
    return;
  }

  showLocationMessage('Finding your location…');
  locationButton.disabled = true;
  locationButton.setAttribute('aria-busy', 'true');

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      await saveUserLocation(position);
      locationButton.disabled = false;
      locationButton.removeAttribute('aria-busy');
    },
    (error) => {
      handleLocationError(error);
      locationButton.disabled = false;
      locationButton.removeAttribute('aria-busy');
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000
    }
  );
}

locationButton.addEventListener('click', requestUserLocation);

const savedLocation = getStoredUserLocation();

if (savedLocation?.placeName) {
  showLocationMessage(savedLocation.placeName);
} else if (savedLocation) {
  sessionStorage.removeItem('weatherGptUserLocation');
  showLocationMessage(locationButtonDefaultLabel);
}