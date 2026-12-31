// 🌤️ CARD PRINCIPAL (TEMPO AGORA) E RESUMO INTELIGENTE
import { convertTemp, formatTemp, formatClock, formatWind, getCityNow } from "../services/preferences.js";
import { getWeatherStyle } from "../services/weather-codes.js";

const $ = (selector) => document.querySelector(selector);

let clockTimer = null;

// Posição do dia de hoje (na cidade) dentro das listas diárias
export function getTodayIndex({ daily, current }) {
    return Math.max(daily.time.indexOf(current.time.slice(0, 10)), 0);
}

// Posição da hora atual dentro das listas por hora
export function getHourIndex({ hourly, current }) {
    return Math.max(hourly.time.indexOf(`${current.time.slice(0, 13)}:00`), 0);
}

function renderClock(utcOffset) {
    const now = getCityNow(utcOffset);
    const date = new Date(`${now.slice(0, 10)}T00:00Z`);
    const part = (options) => date.toLocaleDateString("pt-BR", { ...options, timeZone: "UTC" }).replace(".", "");

    $("[data-weather-time]").textContent = formatClock(now);
    $("[data-weather-date]").textContent = `${part({ weekday: "short" })}, ${date.getUTCDate()} ${part({ month: "short" })}`;
}

// 💬 Frase curta sobre o momento
function getInsight(current) {
    const hour = Number(current.time.slice(11, 13));
    const period = hour < 6 ? "Madrugada" : hour < 12 ? "Manhã" : hour < 18 ? "Tarde" : "Noite";

    const feels = current.apparent_temperature;
    const feeling = feels < 12 ? "fria" : feels < 19 ? "fresca" : feels < 28 ? "agradável" : feels < 34 ? "quente" : "muito quente";

    const sky = getWeatherStyle(current.weather_code, current.is_day).sky;
    const visibility = current.visibility >= 10000 ? "boa visibilidade" : current.visibility >= 4000 ? "visibilidade moderada" : "baixa visibilidade";

    return `${period} ${feeling} com ${sky} e ${visibility}.`;
}

// 🧠 Escolhe os avisos mais importantes das próximas horas
function getSmartSummary(data) {
    const { current, daily, hourly } = data;
    const today = getTodayIndex(data);
    const start = getHourIndex(data);
    const next = hourly.time.slice(start, start + 12).map((time, i) => ({
        time,
        code: hourly.weather_code[start + i],
        rain: hourly.precipitation_probability[start + i] ?? 0
    }));
    const tips = [];

    const storm = next.find((item) => item.code >= 95);
    const rain = next.find((item) => item.rain >= 60);

    if (storm) tips.push(`Risco de tempestade perto das ${formatClock(storm.time)} — evite áreas abertas.`);
    else if (rain) tips.push(`${rain.rain}% de chance de chuva perto das ${formatClock(rain.time)} — leve um guarda-chuva.`);

    const beforeSunset = current.time < daily.sunset[today];
    if (beforeSunset && daily.uv_index_max[today] >= 6) tips.push("Índice UV elevado — use protetor solar.");

    if (current.apparent_temperature >= 32) tips.push("Calor forte — beba bastante água.");
    else if (current.apparent_temperature <= 10) tips.push("Está frio — saia agasalhado.");

    if (current.wind_gusts_10m >= 40) tips.push(`Rajadas de até ${formatWind(current.wind_gusts_10m)}.`);
    if (current.relative_humidity_2m <= 30) tips.push("Ar seco — hidrate-se.");

    const difference = daily.temperature_2m_max[today + 1] - daily.temperature_2m_max[today];
    if (Math.abs(difference) >= 4) {
        const degrees = Math.abs(convertTemp(daily.temperature_2m_max[today + 1]) - convertTemp(daily.temperature_2m_max[today]));
        tips.push(`Amanhã a máxima ${difference > 0 ? "sobe" : "cai"} ${degrees}º.`);
    }

    if (!tips.length) return "Tempo estável — bom momento para atividades ao ar livre.";

    return tips.slice(0, 2).join(" ");
}

export function renderCurrentWeather(data, city, isMyLocation) {
    const { current, daily } = data;
    const today = getTodayIndex(data);
    const style = getWeatherStyle(current.weather_code, current.is_day);

    $("[data-weather-city]").textContent = city.name;
    $("[data-weather-country]").textContent = [city.region !== city.name && city.region, city.country].filter(Boolean).join(", ");
    $("[data-weather-location-icon]").hidden = !isMyLocation;

    const icon = $("[data-weather-icon]");
    icon.className = `current-weather__icon ${style.icon}`;
    icon.style.color = style.color;

    $("[data-weather-temperature]").innerHTML = `${convertTemp(current.temperature_2m)} <span>º</span>`;
    $("[data-weather-condition]").textContent = style.text;
    $("[data-weather-feels]").textContent = `Sensação de ${formatTemp(current.apparent_temperature)}`;
    $("[data-weather-min]").textContent = formatTemp(daily.temperature_2m_min[today]);
    $("[data-weather-max]").textContent = formatTemp(daily.temperature_2m_max[today]);

    $("[data-weather-insight-icon]").innerHTML = `<i class="${style.icon}" aria-hidden="true"></i>`;
    $("[data-weather-insight-text]").textContent = getInsight(current);
    $("[data-weather-summary-text]").textContent = getSmartSummary(data);

    // O relógio anda sozinho, no fuso da cidade
    clearInterval(clockTimer);
    renderClock(data.utc_offset_seconds);
    clockTimer = setInterval(() => renderClock(data.utc_offset_seconds), 15000);
}
