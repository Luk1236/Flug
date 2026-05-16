export interface WeatherData {
  temp: number;
  windSpeed: number;
  condition: string;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code`
    );
    const data = await response.json();
    
    // Simple mapping for weather codes
    const code = data.current.weather_code;
    let condition = "Klar";
    if (code > 0 && code < 4) condition = "Leicht bewölkt";
    if (code >= 45 && code <= 48) condition = "Neblig";
    if (code >= 51 && code <= 67) condition = "Regen";
    if (code >= 71 && code <= 77) condition = "Schnee";
    if (code >= 80) condition = "Gewitter";

    return {
      temp: data.current.temperature_2m,
      windSpeed: data.current.wind_speed_10m,
      condition
    };
  } catch (error) {
    console.error("Weather fetch failed", error);
    return { temp: 0, windSpeed: 0, condition: "Unbekannt" };
  }
}
