/**
 * Convert Celsius to Fahrenheit
 */
export function celsiusToFahrenheit(celsius) {
  return (celsius * 9/5) + 32;
}

/**
 * Convert Fahrenheit to Celsius
 */
export function fahrenheitToCelsius(fahrenheit) {
  return (fahrenheit - 32) * 5/9;
}

/**
 * Format temperature with unit
 */
export function formatTemp(temp, unit = 'F') {
  const rounded = Math.round(temp * 10) / 10;
  return `${rounded}°${unit}`;
}

/**
 * Get temperature in the appropriate unit for a country
 */
export function getDisplayTemp(tempCelsius, country) {
  const usesFahrenheit = ["US", "USA", "United States"].includes(country);

  if (usesFahrenheit) {
    return {
      value: celsiusToFahrenheit(tempCelsius),
      unit: 'F'
    };
  }

  return {
    value: tempCelsius,
    unit: 'C'
  };
}
