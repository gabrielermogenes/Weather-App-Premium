// 📈 CARD DA PREVISÃO PARA 24 HORAS
import { formatTemp, formatWind, formatClock } from "../services/preferences.js";
import { getWeatherStyle, weatherIcon } from "../services/weather-codes.js";
import { getHourIndex } from "./current-weather-render.js";

const chartWrapper = document.getElementById("hourly-chart-area").parentElement;
const chartNote = document.getElementById("hourly-note");
let lastChartData = null;

// 📈 FUNÇÃO QUE DESENHA O GRÁFICO
function drawChart(combinedData) {
    const listContainer = document.querySelector(".hourly-forecast-list") || document.getElementById("hourly-list");
    const svgElement = document.querySelector(".hourly-forecast-svg") || document.getElementById("hourly-svg");

    if (!listContainer || !svgElement) return;
    const scrollPosition = chartWrapper.scrollLeft;
    listContainer.innerHTML = "";

    let svgPath = "";
    // Em tela larga as 24 horas dividem o card inteiro; nas outras, 60px cada e rolagem
    const spaceForEach = chartWrapper.clientWidth / combinedData.length;
    const fitsAll = spaceForEach >= 42;
    const itemWidth = fitsAll ? spaceForEach : 60;

    // Com as horas mais juntas, a unidade do vento vai para o topo do card
    const windUnit = combinedData[0]?.wind.split(" ")[1];
    chartNote.textContent = fitsAll ? `Vento em ${windUnit}` : "";
    let validTempPoints = [];

    // Ajuste das alturas do layout
    const containerHeight = Math.max(160, chartWrapper.offsetHeight - (fitsAll ? 0 : 16)); // 16px para a barra de rolagem
    const graphStartY = 30;
    const graphHeight = containerHeight - (fitsAll ? 140 : 120); // o resto fica para os números, ícones e horas

    // Cria as divs para todos os pontos
    combinedData.forEach((item, index) => {
        const div = document.createElement("div");
        div.style.display = "flex";
        div.style.flexDirection = "column";
        div.style.position = "relative";
        div.style.width = `${itemWidth}px`;
        div.style.height = `${containerHeight}px`;
        div.style.flexShrink = "0";

        validTempPoints.push({ index: index, temp: item.temp, div: div, item: item });
        listContainer.appendChild(div);
    });

    if (validTempPoints.length > 0) {
        const temps = validTempPoints.map((p) => p.temp);
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);
        const tempRange = maxTemp - minTemp || 1;

        validTempPoints.forEach((point, i) => {
            const x = point.index * itemWidth + itemWidth / 2;
            const yOffset = ((point.temp - minTemp) / tempRange) * graphHeight;
            const y = graphStartY + graphHeight - yOffset;

            svgPath += i === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `;

            // O QUE FICA NO TOPO (TEXTO DO SOL OU TEMPERATURA)
            let topContent = "";
            if (point.item.isSunEvent) {
                topContent = `
                    <!-- TEXTO DO SOL (white-space: nowrap impede quebrar a linha, translateX centraliza perfeito) -->
                    <div style="position: absolute; top: ${fitsAll ? y + 4 : y - 25}px; left: 50%; transform: translateX(-50%); white-space: nowrap; text-align: center; z-index: 10;">
                        <span style="font-size: 0.75rem; font-weight: bold; color: #FF9500; line-height: 1;">${point.item.label}</span>
                    </div>
                `;
            } else {
                topContent = `
                    <!-- TEMPERATURA NORMAL -->
                    <div style="position: absolute; top: ${y - 25}px; left: 0; width: 100%; text-align: center; z-index: 10;">
                        <span style="font-size: 1rem; font-weight: bold; color: #fff;">${formatTemp(point.temp)}</span>
                    </div>
                `;
            }

            // JUNTA O TOPO COM A BASE (IGUAL PARA TODOS AGORA)
            point.div.innerHTML = `
                ${topContent}

                <!-- ÍCONE E VENTO (USANDO FLEXBOX PARA CENTRALIZAR PERFEITAMENTE) -->
                <div style="position: absolute; bottom: 25px; left: 0; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; height: 45px;">
                     ${weatherIcon(point.item.style, "forecast__hour-icon")}
                    <span style="font-size: 0.7rem; color: #aaa; line-height: 1;">${fitsAll ? point.item.wind.split(" ")[0] : point.item.wind}</span>
                </div>

                <!-- HORA FIXA NO FUNDO -->
                <div style="position: absolute; bottom: 0px; left: 0; width: 100%; text-align: center;">
                    <span style="font-size: 0.85rem; font-weight: 500; color: #fff;">${point.item.time}</span>
                </div>
            `;
        });

        const firstX = itemWidth / 2;
        const lastX = (validTempPoints.length - 0.5) * itemWidth;
        const areaBottom = containerHeight - 78; // logo acima dos ícones

        svgElement.innerHTML = `
            <defs>
                <linearGradient id="hourly-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="#ffd166" stop-opacity="0.28" />
                    <stop offset="1" stop-color="#ffd166" stop-opacity="0" />
                </linearGradient>
            </defs>
            <path class="forecast__svg-area" d="${svgPath} L ${lastX} ${areaBottom} L ${firstX} ${areaBottom} Z" />
            <path d="${svgPath}" fill="none" stroke="#FFD700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        svgElement.style.width = `${combinedData.length * itemWidth}px`;
        svgElement.style.height = `${containerHeight}px`;
        chartWrapper.scrollLeft = scrollPosition;
    }
}

export function renderHourlyForecast(weatherData) {
    const startIndex = getHourIndex(weatherData); // hora atual na cidade, não no computador

    const forecastData = [];
    let endTimeIndex = startIndex + 23;
    if (endTimeIndex >= weatherData.hourly.time.length) endTimeIndex = weatherData.hourly.time.length - 1;

    for (let i = 0; i < 24; i++) {
        const dataIndex = startIndex + i;
        if (weatherData.hourly.time[dataIndex]) {
            const fullTime = weatherData.hourly.time[dataIndex];
            const hourOnly = fullTime.substring(11, 16);
            const isDay = weatherData.hourly.is_day[dataIndex];
            const weatherCode = weatherData.hourly.weather_code[dataIndex];
            const style = getWeatherStyle(weatherCode, isDay);

            forecastData.push({
                fullTime: fullTime,
                time: i === 0 ? "Agora" : formatClock(hourOnly, { compact: true }),
                temp: weatherData.hourly.temperature_2m[dataIndex],
                style: style,
                wind: formatWind(weatherData.hourly.wind_speed_10m[dataIndex], 1)
            });
        }
    }

    const startTimeString = weatherData.hourly.time[startIndex];
    const endTimeString = weatherData.hourly.time[endTimeIndex];

    const sunEvents = [];
    const addSunEvent = (isoString, label) => {
        if (isoString >= startTimeString && isoString <= endTimeString) {
            sunEvents.push({
                isSunEvent: true,
                fullTime: isoString,
                time: formatClock(isoString),
                label: label,
                wind: "" // Será preenchido abaixo
            });
        }
    };

    // Percorre todos os dias; addSunEvent só aceita os que caem nas próximas 24 horas
    weatherData.daily.sunrise.forEach((time) => addSunEvent(time, "Nascer do sol"));
    weatherData.daily.sunset.forEach((time) => addSunEvent(time, "Pôr do sol"));

    let combinedData = [...forecastData, ...sunEvents];
    combinedData.sort((a, b) => a.fullTime.localeCompare(b.fullTime));

    // MÁGICA AQUI: O evento do sol "copia" a temperatura, vento e ícone da hora mais próxima!
    for (let i = 0; i < combinedData.length; i++) {
        if (combinedData[i].isSunEvent) {
            let refTemp = 0;
            let refWind = "";
            let refStyle = null;
            let found = false;

            // Procura a hora anterior
            for (let j = i - 1; j >= 0; j--) {
                if (!combinedData[j].isSunEvent) {
                    refTemp = combinedData[j].temp;
                    refWind = combinedData[j].wind;
                    refStyle = combinedData[j].style;
                    found = true;
                    break;
                }
            }
            // Se não achar (raro), procura a hora seguinte
            if (!found) {
                for (let j = i + 1; j < combinedData.length; j++) {
                    if (!combinedData[j].isSunEvent) {
                        refTemp = combinedData[j].temp;
                        refWind = combinedData[j].wind;
                        refStyle = combinedData[j].style;
                        break;
                    }
                }
            }

            combinedData[i].temp = refTemp;
            combinedData[i].wind = refWind;
            combinedData[i].style = refStyle;
        }
    }

    lastChartData = combinedData;
    drawChart(combinedData);
}

// Redesenha quando o card muda de tamanho
new ResizeObserver(() => {
    requestAnimationFrame(() => {
        if (lastChartData) drawChart(lastChartData);
    });
}).observe(chartWrapper);
