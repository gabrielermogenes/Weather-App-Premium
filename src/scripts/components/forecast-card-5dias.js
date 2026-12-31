// 📅 CARD E POP-UP DA PREVISÃO PARA 5 DIAS
import { formatTemp, formatWind } from "../services/preferences.js";
import { getWeatherStyle, weatherIcon } from "../services/weather-codes.js";

const dailyList = document.getElementById("daily-list");
const dailyModal = document.getElementById("daily-modal");
const dailyChart = document.getElementById("daily-chart");
const dailyCloseButton = document.getElementById("daily-modal-close");
const dailyOpenButtons = document.querySelectorAll("[data-open-daily]");

// No celular o card mostra 3 dias; no computador cabem os 5
const wideScreen = window.matchMedia("(min-width: 1080px)");
let lastWeather = null;

// Medidas do gráfico do pop-up (em pixels)
const COLUMN_WIDTH = 104;
const CHART_HEIGHT = 230;
const CHART_PADDING = 34; // espaço para os números acima e abaixo das linhas

// "2027-01-01" → "Hoje", "Amanhã", "Sex."...
function getDayName(date, offset) {
    if (offset === -1) return "Ontem";
    if (offset === 0) return "Hoje";
    if (offset === 1) return "Amanhã";

    const name = new Date(`${date}T00:00Z`)
        .toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" })
        .replace(".", "");

    return `${name[0].toUpperCase()}${name.slice(1)}.`;
}

// "2027-01-01" → "1/1"
function getShortDate(date) {
    const [, month, day] = date.split("-");
    return `${Number(day)}/${Number(month)}`;
}

// O tempo da noite vem das horas entre 18h e 23h (o código mais alto é o mais severo)
function getNightCode(hourly, date) {
    const codes = hourly.weather_code.filter((code, i) => {
        const hour = Number(hourly.time[i].substring(11, 13));
        return code !== null && hourly.time[i].startsWith(date) && hour >= 18;
    });

    return Math.max(...codes, 0);
}

// 🔢 JUNTA OS DADOS DA API EM UMA LISTA, UM OBJETO POR DIA
function getDays({ daily, hourly, current }) {
    const todayIndex = daily.time.indexOf(current.time.substring(0, 10));

    return daily.time.map((date, i) => ({
        offset: i - todayIndex,
        name: getDayName(date, i - todayIndex),
        date: getShortDate(date),
        max: daily.temperature_2m_max[i],
        min: daily.temperature_2m_min[i],
        dayStyle: getWeatherStyle(daily.weather_code[i], 1),
        nightStyle: getWeatherStyle(getNightCode(hourly, date), 0),
        wind: daily.wind_speed_10m_max[i],
        windDirection: Number(daily.wind_direction_10m_dominant[i]) || 0 // só número entra no HTML
    }));
}

// 📋 AS LINHAS DO CARD, UMA POR DIA
function renderDailyCard(days, current) {
    const visibleDays = days.filter((day) => day.offset >= 0).slice(0, wideScreen.matches ? 5 : 3);

    // As barras usam a mesma escala, para dar para comparar um dia com o outro
    const lowest = Math.min(...visibleDays.map((day) => day.min));
    const highest = Math.max(...visibleDays.map((day) => day.max));
    const range = highest - lowest || 1;
    const toPercent = (temp) => ((temp - lowest) / range) * 100;

    dailyList.innerHTML = visibleDays
        .map((day) => {
            const isToday = day.offset === 0;
            const style = isToday ? getWeatherStyle(current.weather_code, current.is_day) : day.dayStyle;
            const now = Math.min(Math.max(current.temperature_2m, day.min), day.max);

            return `
            <div class="forecast__card-lines">
                <p class="forecast__card-day">${day.name}</p>
                ${weatherIcon(style, "forecast__card-icon")}
                <div class="forecast__card-temps">
                    <span class="forecast__card-min">${formatTemp(day.min)}</span>
                    <div class="forecast__card-bartemp">
                        <span class="forecast__card-barfill" style="left: ${toPercent(day.min)}%; right: ${100 - toPercent(day.max)}%;"></span>
                        ${isToday ? `<span class="forecast__card-bardot" style="left: ${toPercent(now)}%;"></span>` : ""}
                    </div>
                    <span class="forecast__card-max">${formatTemp(day.max)}</span>
                </div>
            </div>
        `;
        })
        .join("");
}

// 📈 LINHA CURVA QUE PASSA POR TODOS OS PONTOS
function getCurve(points) {
    const last = points.length - 1;

    return points.slice(0, last).reduce((path, point, i) => {
        const before = points[Math.max(i - 1, 0)];
        const next = points[i + 1];
        const after = points[Math.min(i + 2, last)];

        return (
            `${path} C ${point.x + (next.x - before.x) / 6} ${point.y + (next.y - before.y) / 6}, ` +
            `${next.x - (after.x - point.x) / 6} ${next.y - (after.y - point.y) / 6}, ${next.x} ${next.y}`
        );
    }, `M ${points[0].x} ${points[0].y}`);
}

// Desenha uma linha do gráfico: "max" tem o número em cima, "min" embaixo
function getChartLine(days, type, toY) {
    const width = days.length * COLUMN_WIDTH;
    const points = days.map((day, i) => ({ x: (i + 0.5) * COLUMN_WIDTH, y: toY(day[type]) }));

    // Pontos extras fazem a linha chegar até as bordas
    const curve = getCurve([{ x: 0, y: points[0].y }, ...points, { x: width, y: points.at(-1).y }]);

    const labels = points
        .map(
            (point, i) => `
        <g class="daily-chart__point ${days[i].offset < 0 ? "daily-chart__past" : ""}" style="--i: ${i};">
            <circle cx="${point.x}" cy="${point.y}" r="4" class="daily-chart__dot daily-chart__dot--${type}" />
            <text x="${point.x}" y="${point.y + (type === "max" ? -13 : 26)}" text-anchor="middle" class="daily-chart__temp">${formatTemp(days[i][type])}</text>
        </g>
    `
        )
        .join("");

    return `<path d="${curve}" pathLength="1" class="daily-chart__line daily-chart__line--${type}" />${labels}`;
}

// 🪟 CONTEÚDO DO POP-UP
function renderDailyModal(days) {
    const width = days.length * COLUMN_WIDTH;
    const highest = Math.max(...days.map((day) => day.max));
    const lowest = Math.min(...days.map((day) => day.min));
    const range = highest - lowest || 1;
    const toY = (temp) => CHART_PADDING + ((highest - temp) / range) * (CHART_HEIGHT - CHART_PADDING * 2);

    const columnClass = (day) => `daily-chart__column ${day.offset < 0 ? "daily-chart__past" : ""}`;
    const todayColumn = days.findIndex((day) => day.offset === 0);

    dailyChart.style.width = `${width}px`;
    dailyChart.innerHTML = `
        <span class="daily-chart__today" style="left: ${todayColumn * COLUMN_WIDTH}px; width: ${COLUMN_WIDTH}px;"></span>

        <div class="daily-chart__row">
            ${days
                .map(
                    (day, i) => `
                <div class="${columnClass(day)}" style="--i: ${i};">
                    <p class="daily-chart__day">${day.name}</p>
                    <p class="daily-chart__date">${day.date}</p>
                    ${weatherIcon(day.dayStyle, "daily-chart__icon")}
                </div>
            `
                )
                .join("")}
        </div>

        <svg width="${width}" height="${CHART_HEIGHT}" class="daily-chart__svg" role="img" aria-label="Temperaturas máximas e mínimas de cada dia">
            ${getChartLine(days, "max", toY)}
            ${getChartLine(days, "min", toY)}
        </svg>

        <div class="daily-chart__row">
            ${days
                .map(
                    (day, i) => `
                <div class="${columnClass(day)}" style="--i: ${i};">
                    ${weatherIcon(day.nightStyle, "daily-chart__icon")}
                    <p class="daily-chart__wind">
                        <!-- A seta aponta de onde o vento vem, igual à bússola -->
                        <svg viewBox="0 0 12 12" class="daily-chart__arrow" style="transform: rotate(${day.windDirection}deg);" aria-hidden="true">
                            <path d="M 6 0 L 11 12 L 6 9 L 1 12 Z" />
                        </svg>
                        ${formatWind(day.wind, 1)}
                    </p>
                </div>
            `
                )
                .join("")}
        </div>
    `;
}

export function renderDailyForecast(weatherData) {
    if (!dailyList || !dailyChart) return;

    const days = getDays(weatherData);

    lastWeather = weatherData;
    renderDailyCard(days, weatherData.current);
    renderDailyModal(days);
}

// 🖱️ ABRIR E FECHAR O POP-UP (a tecla Esc já fecha sozinha)
if (dailyModal && dailyCloseButton) {
    dailyOpenButtons.forEach((button) => {
        button.addEventListener("click", () => dailyModal.showModal());
    });

    dailyCloseButton.addEventListener("click", () => dailyModal.close());

    // O clique só cai no próprio dialog quando é no fundo escuro, fora do conteúdo
    dailyModal.addEventListener("click", (event) => {
        if (event.target === dailyModal) dailyModal.close();
    });
}

// Troca a quantidade de dias quando a janela muda de tamanho
wideScreen.addEventListener("change", () => {
    if (lastWeather) renderDailyCard(getDays(lastWeather), lastWeather.current);
});
