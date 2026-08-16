const GEOCODING_API_URL =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API_URL =
    "https://api.open-meteo.com/v1/forecast";

export async function searchCity(city) {
    const url =
        `${GEOCODING_API_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

    const response = await fetch(url);
    const data = await response.json();

    return data.results?.[0] ?? null;
}

export async function getWeather(latitude, longitude) {
    const url =
        `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,cloud_cover,visibility,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);
    const data = await response.json();

    return data;
}
