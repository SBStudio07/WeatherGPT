import { getPrototypeAnswer } from './chat-service.js';

export function setupChat() {
  const form = document.querySelector('#weather-form');
  const input = document.querySelector('#weather-question');
  const answer = document.querySelector('#weather-answer');
  if (!form || !input || !answer) return;
  const showAnswer = (question) => { answer.textContent = `WeatherGPT: ${getPrototypeAnswer(question)}`; answer.classList.add('is-visible'); };
  form.addEventListener('submit', (event) => { event.preventDefault(); showAnswer(input.value.trim()); });
  document.querySelectorAll('[data-prompt]').forEach((button) => button.addEventListener('click', () => { input.value = button.dataset.prompt; showAnswer(input.value); }));
}
