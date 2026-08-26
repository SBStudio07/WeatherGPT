const weatherForm = document.querySelector('#weather-form');
const questionInput = document.querySelector('#weather-question');
const answer = document.querySelector('#weather-answer');
const menuButton = document.querySelector('#menu-button');
const sidebar = document.querySelector('.sidebar');
const locationButton = document.querySelector('#location-button');
const locationName = document.querySelector('#location-name');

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

locationButton.addEventListener('click', () => {
  const nextLocation = locationName.textContent.startsWith('New Delhi') ? 'Pune, Maharashtra' : 'New Delhi, India';
  locationName.textContent = nextLocation;
});