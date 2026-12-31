const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchCity(city) {
    const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

    const response = await fetch(url);
    const data = await response.json();

    return data.results?.[0] ?? null;
}

export async function getWeather(latitude, longitude) {
    // past_days=1 traz também o dia de ontem (usado no pop-up de 5 dias)
    // Adicionado: is_day nas horas (para saber se é sol ou lua) e daily=sunrise,sunset
    const url = `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,cloud_cover,visibility,wind_speed_10m,wind_gusts_10m,wind_direction_10m&hourly=temperature_2m,weather_code,wind_speed_10m,is_day&daily=sunrise,sunset,daylight_duration,weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto&past_days=1&forecast_days=5`;

    const response = await fetch(url);
    const data = await response.json();

    return data;
}