const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";
const REVERSE_API_URL = "https://nominatim.openstreetmap.org/reverse"; // coordenadas → nome da cidade
const REQUEST_TIMEOUT = 10000; // desiste depois de 10 segundos

async function fetchJson(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
    // Só o domínio na mensagem: a URL completa tem a localização da pessoa
    if (!response.ok) throw new Error(`Erro ${response.status} em ${new URL(url).host}`);
    return response.json();
}

// 🔍 Lista de cidades com um nome parecido com o que foi digitado
export async function searchCities(name) {
    const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(name)}&count=10&language=pt&format=json`;
    const { results = [] } = await fetchJson(url);

    return results
        .filter((result) => /^(PPL|ISL|ADM)/.test(result.feature_code)) // cidades e ilhas (países vêm do places.js)
        .map((result) => ({
            name: result.name,
            region: result.admin1 ?? "",
            country: result.country ?? "",
            latitude: result.latitude,
            longitude: result.longitude,
            population: result.population ?? 0
        }));
}

// 📍 Descobre o nome da cidade onde o usuário está
export async function getCityByCoords(latitude, longitude) {
    const fallback = { name: "Minha localização", region: "", country: "", latitude, longitude };

    try {
        const url = `${REVERSE_API_URL}?format=jsonv2&zoom=10&accept-language=pt-BR&lat=${latitude}&lon=${longitude}`;
        const { address = {} } = await fetchJson(url);
        const name = address.city ?? address.town ?? address.village ?? address.municipality ?? address.county;

        if (!name) return fallback;

        return { ...fallback, name, region: address.state ?? "", country: address.country ?? "" };
    } catch {
        return fallback; // sem o nome, o tempo ainda funciona pelas coordenadas
    }
}

// 🛡️ A previsão só pode ter números e datas ("2026-12-31" ou "2026-12-31T15:05").
// Se vier outra coisa, a resposta é recusada antes de chegar aos cards.
const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

const isExpectedValue = (value) =>
    value === null || Number.isFinite(value) || (typeof value === "string" && DATE_FORMAT.test(value));

function checkWeather(data) {
    const { current, hourly, daily, utc_offset_seconds: utcOffset } = data;
    const values = [current, hourly, daily].flatMap((group) => Object.values(group).flat());

    if (!Number.isFinite(utcOffset) || !values.every(isExpectedValue)) {
        throw new Error("A API de clima respondeu em um formato inesperado");
    }

    return data;
}

export async function getWeather(latitude, longitude) {
    const params = {
        latitude,
        longitude,
        current:
            "temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,cloud_cover,visibility,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl,uv_index",
        hourly: "temperature_2m,weather_code,wind_speed_10m,is_day,precipitation_probability,pressure_msl",
        daily: "sunrise,sunset,daylight_duration,weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_direction_10m_dominant,uv_index_max",
        timezone: "auto",
        past_days: 1, // traz também o dia de ontem (usado no pop-up de 5 dias)
        forecast_days: 5
    };

    return checkWeather(await fetchJson(`${WEATHER_API_URL}?${new URLSearchParams(params)}`));
}

// Temperatura atual de várias cidades em um pedido só (lista de cidades salvas)
export async function getCurrentTemps(cities) {
    const latitudes = cities.map((city) => city.latitude).join(",");
    const longitudes = cities.map((city) => city.longitude).join(",");
    const data = await fetchJson(
        `${WEATHER_API_URL}?latitude=${latitudes}&longitude=${longitudes}&current=temperature_2m`
    );

    // Com uma cidade a API responde um objeto; com várias, uma lista
    return [data].flat().map((item) => item.current.temperature_2m);
}
