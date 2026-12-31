// 🧩 OS SEIS CARDS PEQUENOS: UV, UMIDADE, SENSAÇÃO, VENTO, SOL E PRESSÃO
import { formatTemp, formatClock, convertWind, windLabel, getCityNow } from "../services/preferences.js";
import { getTodayIndex, getHourIndex } from "./current-weather-render.js";

const $ = (id) => document.getElementById(id);
const clamp = (value) => Math.min(Math.max(value, 0), 1);

// Os medidores são arcos de 270°, que começam embaixo à esquerda (135°)
const gaugeAngle = (fraction) => 135 + clamp(fraction) * 270;

let sunTimer = null;

// ☀️ UV
function renderUv(current) {
    const uv = Math.round(current.uv_index);
    const label = uv < 3 ? "Fraco" : uv < 6 ? "Moderado" : uv < 8 ? "Alto" : uv < 11 ? "Muito alto" : "Extremo";
    const angle = (gaugeAngle(current.uv_index / 11) * Math.PI) / 180;

    $("detail-uv").textContent = label;
    $("detail-uv-number").textContent = uv;
    $("detail-uv-dot").setAttribute("cx", 50 + 40 * Math.cos(angle));
    $("detail-uv-dot").setAttribute("cy", 50 + 40 * Math.sin(angle));
}

// 💧 Umidade (o arco tem pathLength="100", então o traço é a própria porcentagem)
function renderHumidity(current) {
    $("detail-humidity").textContent = `${current.relative_humidity_2m}%`;
    $("detail-humidity-arc").style.strokeDasharray = `${current.relative_humidity_2m} 100`;
}

// 🌡️ Sensação: o ponteiro vai de 0°C a 40°C
function renderFeels(current) {
    $("detail-feels").textContent = formatTemp(current.apparent_temperature);
    $("detail-feels-needle").style.transform = `rotate(${gaugeAngle(current.apparent_temperature / 40)}deg)`;
}

// 🧭 Vento: o título diz de onde ele vem e a seta aponta para onde ele vai
function renderWind(current) {
    const names = ["Norte", "Nordeste", "Leste", "Sudeste", "Sul", "Sudoeste", "Oeste", "Noroeste"];
    const name = names[Math.round(current.wind_direction_10m / 45) % names.length];

    $("detail-wind-title").textContent = name;
    $("detail-wind").textContent = convertWind(current.wind_speed_10m, 1);
    $("detail-wind-unit").textContent = windLabel();
    $("detail-wind-needle").style.transform = `rotate(${current.wind_direction_10m}deg)`;
}

// 🌅 Curva do sol ao longo das 24 horas do dia
function renderSun(data) {
    const { daily } = data;
    const today = getTodayIndex(data);
    const toMinutes = (iso) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));

    const sunrise = toMinutes(daily.sunrise[today]);
    const sunset = toMinutes(daily.sunset[today]);
    const daylight = daily.daylight_duration[today] / 60;
    const polar = daylight <= 0 || daylight >= 1439; // noite polar ou sol da meia-noite
    const now = toMinutes(getCityNow(data.utc_offset_seconds));

    const horizon = 48;
    function height(minute) {
        if (polar) return daylight <= 0 ? horizon + 10 : horizon - 24;

        if (minute >= sunrise && minute <= sunset) {
            return horizon - 34 * Math.sin((Math.PI * (minute - sunrise)) / (sunset - sunrise));
        }

        const night = 1440 - (sunset - sunrise);
        const passed = (minute - sunset + 1440) % 1440;
        return horizon + 12 * Math.sin((Math.PI * passed) / night);
    }

    const toX = (minute) => 6 + (minute / 1440) * 108;
    const points = Array.from({ length: 73 }, (_, i) => `${toX(i * 20)} ${height(i * 20)}`);

    $("detail-sun-day").setAttribute("d", `M ${points.join(" L ")}`);
    $("detail-sun-night").setAttribute("d", `M ${points.join(" L ")}`);
    $("detail-sun-dot").setAttribute("cx", toX(now));
    $("detail-sun-dot").setAttribute("cy", height(now));

    const showSunset = now >= sunrise && now < sunset;
    const nextSunrise = now >= sunset ? (daily.sunrise[today + 1] ?? daily.sunrise[today]) : daily.sunrise[today];
    const sunriseText = polar ? "--:--" : formatClock(nextSunrise);
    const sunsetText = polar ? "--:--" : formatClock(daily.sunset[today]);

    $("detail-sun-title").textContent = showSunset ? "Pôr do sol" : "Nascer do sol";
    $("detail-sun").textContent = showSunset ? sunsetText : sunriseText;
    $("detail-sunrise").textContent = sunriseText;
    $("detail-sunset").textContent = sunsetText;
}

// 🎈 Pressão: a seta compara com 3 horas atrás
function renderPressure(data) {
    const pressure = data.current.pressure_msl;
    const before = data.hourly.pressure_msl[Math.max(getHourIndex(data) - 3, 0)];
    const difference = pressure - before;
    const trend =
        difference > 1
            ? { angle: 0, text: "subindo" }
            : difference < -1
              ? { angle: 180, text: "caindo" }
              : { angle: 90, text: "estável" };

    $("detail-pressure").textContent = Math.round(pressure);
    $("detail-pressure-marker").style.transform = `rotate(${gaugeAngle((pressure - 980) / 60)}deg)`;
    $("detail-pressure-arrow").style.transform = `rotate(${trend.angle}deg)`;
    $("detail-pressure-gauge").setAttribute("aria-label", `Pressão ${trend.text}`);
}

export function renderDetails(data) {
    renderUv(data.current);
    renderHumidity(data.current);
    renderFeels(data.current);
    renderWind(data.current);
    renderPressure(data);

    // O ponto do sol anda sozinho
    clearInterval(sunTimer);
    renderSun(data);
    sunTimer = setInterval(() => renderSun(data), 60000);
}
