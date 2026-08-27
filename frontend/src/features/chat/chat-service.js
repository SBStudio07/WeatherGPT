export function getPrototypeAnswer(question) {
  const input = question.toLowerCase();
  if (input.includes('rain') || input.includes('umbrella')) return 'Rain is possible in the late afternoon, with the highest chance between 4 PM and 8 PM. Carry an umbrella if you are travelling.';
  if (input.includes('alert') || input.includes('warning')) return 'A moderate thunderstorm watch is active for this evening. Avoid open areas if lightning begins.';
  return 'It is currently partly cloudy at 32 degrees. The next few hours stay warm, with a chance of rain later this evening.';
}
