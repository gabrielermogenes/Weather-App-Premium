// 🌅 CARD DO NASCER E PÔR DO SOL
import { formatClock } from "../services/preferences.js";

const sunChart = document.getElementById("sun-chart");
const sunMarker = document.getElementById("sun-marker");
const sunClip = document.getElementById("sun-clip-rect");
const sunDayPath = document.getElementById("sun-day-progress");
const sunNightPath = document.getElementById("sun-night-progress");
const sunStatus = document.getElementById("sun-status");
const sunCountdown = document.getElementById("sun-countdown");
const sunriseText = document.getElementById("weather__sunrise");
const sunsetText = document.getElementById("weather__sunset");
const daylightText = document.getElementById("weather__daylight");

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

let updateTimer = null;
let animationFrame = null;

// A API manda a hora local da cidade ("2026-12-31T06:12"). O "Z" evita que o
// navegador converta para o fuso horário do computador do usuário.
const toTime = (isoString) => Date.parse(`${isoString}Z`);

// 200 minutos → "3h20min"
function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;

    if (hours === 0) return `${rest}min`;
    return `${hours}h${String(rest).padStart(2, "0")}min`;
}

// 🔢 DESCOBRE SE É DIA OU NOITE E QUANTO DO CAMINHO JÁ PASSOU (0 a 1)
function getSunState(daily, now) {
    const today = new Date(now).toISOString().substring(0, 10);
    const index = Math.max(daily.time.indexOf(today), 0);
    const daylight = Math.round(daily.daylight_duration[index] / 60);

    // Perto dos polos há dias em que o sol não nasce ou não se põe
    if (daylight <= 0 || daylight >= 24 * 60) {
        const isDay = daylight > 0;
        return {
            isDay,
            daylight,
            progress: 0.5,
            sunrise: "--:--",
            sunset: "--:--",
            status: isDay ? "Sol da meia-noite" : "Noite polar",
            countdown: isDay ? "O sol não se põe hoje" : "O sol não nasce hoje"
        };
    }

    const sunrise = toTime(daily.sunrise[index]);
    const sunset = toTime(daily.sunset[index]);
    const isDay = now >= sunrise && now < sunset;

    let start = sunrise;
    let end = sunset;

    if (now < sunrise) {
        // Madrugada: a noite começou no pôr do sol de ontem
        start = daily.sunset[index - 1] ? toTime(daily.sunset[index - 1]) : sunset - DAY;
        end = sunrise;
    } else if (now >= sunset) {
        // Depois do pôr do sol: a noite vai até o nascer de amanhã
        start = sunset;
        end = daily.sunrise[index + 1] ? toTime(daily.sunrise[index + 1]) : sunrise + DAY;
    }

    const progress = Math.min(Math.max((now - start) / (end - start), 0), 1);
    const remaining = formatDuration(Math.max(Math.ceil((end - now) / MINUTE), 0));

    return {
        isDay,
        daylight,
        progress,
        sunrise: daily.sunrise[index].substring(11, 16),
        sunset: daily.sunset[index].substring(11, 16),
        status: isDay ? "Dia" : "Noite",
        countdown: isDay ? `Pôr do sol em ${remaining}` : `Nascer do sol em ${remaining}`
    };
}

// 📈 DESENHA O CAMINHO PERCORRIDO E POSICIONA O SOL (OU A LUA)
function drawProgress(isDay, progress) {
    const path = isDay ? sunDayPath : sunNightPath;
    const length = path.getTotalLength();
    const point = path.getPointAtLength(length * progress);

    path.style.strokeDasharray = `${length * progress} ${length}`;
    sunMarker.setAttribute("transform", `translate(${point.x} ${point.y})`);
    sunClip.setAttribute("width", isDay ? point.x : 0);
}

function animateProgress(isDay, progress) {
    cancelAnimationFrame(animationFrame);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || sunChart.closest(".weather--no-motion")) {
        drawProgress(isDay, progress);
        return;
    }

    const duration = 1200;
    const startTime = performance.now();

    function step(time) {
        const elapsed = Math.min(Math.max((time - startTime) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);

        drawProgress(isDay, progress * eased);
        if (elapsed < 1) animationFrame = requestAnimationFrame(step);
    }

    animationFrame = requestAnimationFrame(step);
}

export function renderSunCard(weatherData) {
    if (!sunChart) return;

    const { daily, utc_offset_seconds: utcOffset } = weatherData;

    function update(animate) {
        const now = Date.now() + utcOffset * 1000; // hora atual na cidade buscada
        const state = getSunState(daily, now);

        sunriseText.textContent = formatClock(state.sunrise);
        sunsetText.textContent = formatClock(state.sunset);
        daylightText.textContent = `${formatDuration(state.daylight)} de sol`;
        sunStatus.textContent = state.status;
        sunCountdown.textContent = state.countdown;

        sunChart.classList.toggle("sun-chart--night", !state.isDay);
        sunChart.setAttribute("aria-label", `${state.status}. ${state.countdown}.`);

        if (animate) animateProgress(state.isDay, state.progress);
        else drawProgress(state.isDay, state.progress);
    }

    // Cada busca troca o relógio da cidade anterior pelo da nova
    clearInterval(updateTimer);
    update(true);
    updateTimer = setInterval(() => update(false), MINUTE);
}
