import { searchCity, getWeather } from "../services/weather-api.js";
import { renderSunCard } from "../components/golden-hour-sol.js";
import { renderDailyForecast } from "../components/forecast-card-5dias.js";

const weatherApp = document.querySelector(".weather");
const weatherHeader = document.querySelector(".weather__header");
const searchForm = document.querySelector(".header__search");
const searchInput = document.querySelector(".header__search-input");

function showWeatherContent() {
    weatherHeader.classList.remove("weather__header--centered");
    weatherApp.classList.add("weather--has-data");
}

// 🎨 FUNÇÃO DE ÍCONES E CORES
function getWeatherStyle(weatherCode, isDay) {
    if (weatherCode === 0) return isDay ? { icon: 'fa-solid fa-sun', color: '#FFD700' } : { icon: 'fa-solid fa-moon', color: '#F1F1F1' }; 
    if (weatherCode >= 1 && weatherCode <= 3) return isDay ? { icon: 'fa-solid fa-cloud-sun', color: '#CCCCCC' } : { icon: 'fa-solid fa-cloud-moon', color: '#CCCCCC' }; 
    if (weatherCode === 45 || weatherCode === 48) return { icon: 'fa-solid fa-smog', color: '#CCCCCC' }; 
    if (weatherCode >= 51 && weatherCode <= 67) return { icon: 'fa-solid fa-cloud-rain', color: '#4A90E2' }; 
    if (weatherCode >= 71 && weatherCode <= 77) return { icon: 'fa-regular fa-snowflake', color: '#FFFFFF' }; 
    if (weatherCode >= 80 && weatherCode <= 82) return { icon: 'fa-solid fa-cloud-showers-heavy', color: '#4A90E2' }; 
    if (weatherCode === 85 || weatherCode === 86) return { icon: 'fa-regular fa-snowflake', color: '#FFFFFF' }; 
    if (weatherCode >= 95) return { icon: 'fa-solid fa-cloud-bolt', color: '#9B59B6' }; 
    return { icon: 'fa-solid fa-cloud', color: '#CCCCCC' }; 
}

// 📈 FUNÇÃO QUE DESENHA O GRÁFICO
function renderHourlyForecast(combinedData) {
    const listContainer = document.querySelector('.hourly-forecast-list') || document.getElementById('hourly-list');
    const svgElement = document.querySelector('.hourly-forecast-svg') || document.getElementById('hourly-svg');
    
    if (!listContainer || !svgElement) return;
    listContainer.innerHTML = '';
    
    let svgPath = '';
    const itemWidth = 60; 
    let validTempPoints = [];

    // Ajuste das alturas do layout
    const containerHeight = 160; 
    const graphStartY = 30; 
    const graphHeight = 40; 

    // Cria as divs para todos os pontos
    combinedData.forEach((item, index) => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.flexDirection = 'column';
        div.style.position = 'relative'; 
        div.style.width = `${itemWidth}px`;
        div.style.height = `${containerHeight}px`;
        div.style.flexShrink = '0';

        validTempPoints.push({ index: index, temp: item.temp, div: div, item: item });
        listContainer.appendChild(div);
    });

    if (validTempPoints.length > 0) {
        const temps = validTempPoints.map(p => p.temp);
        const minTemp = Math.min(...temps);
        const maxTemp = Math.max(...temps);
        const tempRange = (maxTemp - minTemp) || 1;

        validTempPoints.forEach((point, i) => {
            const x = (point.index * itemWidth) + (itemWidth / 2);
            const yOffset = ((point.temp - minTemp) / tempRange) * graphHeight;
            const y = graphStartY + graphHeight - yOffset;
            
            svgPath += i === 0 ? `M ${x} ${y} ` : `L ${x} ${y} `;

            // O QUE FICA NO TOPO (TEXTO DO SOL OU TEMPERATURA)
            let topContent = '';
            if (point.item.isSunEvent) {
                topContent = `
                    <!-- TEXTO DO SOL (white-space: nowrap impede quebrar a linha, translateX centraliza perfeito) -->
                    <div style="position: absolute; top: ${y - 25}px; left: 50%; transform: translateX(-50%); white-space: nowrap; text-align: center; z-index: 10;">
                        <span style="font-size: 0.75rem; font-weight: bold; color: #FF9500; line-height: 1;">${point.item.label}</span>
                    </div>
                `;
            } else {
                topContent = `
                    <!-- TEMPERATURA NORMAL -->
                    <div style="position: absolute; top: ${y - 25}px; left: 0; width: 100%; text-align: center; z-index: 10;">
                        <span style="font-size: 1rem; font-weight: bold; color: #fff;">${point.temp}º</span>
                    </div>
                `;
            }

            // JUNTA O TOPO COM A BASE (IGUAL PARA TODOS AGORA)
            point.div.innerHTML = `
                ${topContent}
                
                <!-- ÍCONE E VENTO (USANDO FLEXBOX PARA CENTRALIZAR PERFEITAMENTE) -->
                <div style="position: absolute; bottom: 25px; left: 0; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; height: 45px;">
                     <i class="${point.item.icon}" style="color: ${point.item.color}; font-size: 1.2rem; margin-bottom: 6px;"></i>
                    <span style="font-size: 0.7rem; color: #aaa; line-height: 1;">${point.item.wind}</span>
                </div>

                <!-- HORA FIXA NO FUNDO -->
                <div style="position: absolute; bottom: 0px; left: 0; width: 100%; text-align: center;">
                    <span style="font-size: 0.85rem; font-weight: 500; color: #fff;">${point.item.time}</span>
                </div>
            `;
        });

        svgElement.innerHTML = `<path d="${svgPath}" fill="none" stroke="#FFD700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
        svgElement.style.width = `${combinedData.length * itemWidth}px`;
        svgElement.style.height = `${containerHeight}px`;
    }
}

// 🧭 FUNÇÃO QUE ATUALIZA O CARD DO VENTO
function updateWindCard(current) {
    const siglas = Object.keys(tableDirection);
    const posicao = Math.round(current.wind_direction_10m / 22.5) % siglas.length;

    document.getElementById("weather__velocity").textContent = ` ${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById("weather__yards").textContent = ` ${Math.round(current.wind_gusts_10m)} km/h`;
    document.getElementById("weather-direction").textContent = ` ${siglas[posicao]}`;

    rotateBus(); // gira a agulha de acordo com a nova sigla
}

// 🔍 FUNÇÃO DE BUSCA E TRATAMENTO DE DADOS
async function handleSearch(event) {
    event.preventDefault();
    const city = searchInput.value.trim();
    if (!city) return;

    const location = await searchCity(city);
    if (!location) {
        console.log("Cidade não encontrada");
        return;
    }

    const weatherData = await getWeather(location.latitude, location.longitude);

    if (weatherData.hourly && weatherData.daily) {
        const now = new Date();
        const ano = now.getFullYear();
        const mes = String(now.getMonth() + 1).padStart(2, '0');
        const dia = String(now.getDate()).padStart(2, '0');
        const hora = String(now.getHours()).padStart(2, '0');
        const currentHourString = `${ano}-${mes}-${dia}T${hora}:00`; 
        
        let startIndex = weatherData.hourly.time.findIndex(time => time.startsWith(currentHourString));
        if (startIndex === -1) startIndex = 0;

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
                    time: i === 0 ? 'Agora' : hourOnly,
                    temp: Math.round(weatherData.hourly.temperature_2m[dataIndex]),
                    icon: style.icon, 
                    color: style.color,
                    wind: weatherData.hourly.wind_speed_10m[dataIndex].toFixed(1).replace('.', ',') + ' km/h'
                });
            }
        }

        const startTimeString = weatherData.hourly.time[startIndex];
        const endTimeString = weatherData.hourly.time[endTimeIndex];
        
        const sunEvents = [];
        const addSunEvent = (isoString, label) => {
            if(isoString >= startTimeString && isoString <= endTimeString) {
                sunEvents.push({
                    isSunEvent: true,
                    fullTime: isoString, 
                    time: isoString.substring(11, 16),
                    label: label,
                    icon: '', color: '', wind: '' // Será preenchido abaixo
                });
            }
        };
        
        // Percorre todos os dias; addSunEvent só aceita os que caem nas próximas 24 horas
        weatherData.daily.sunrise.forEach(time => addSunEvent(time, 'Nascer do sol'));
        weatherData.daily.sunset.forEach(time => addSunEvent(time, 'Pôr do sol'));

        let combinedData = [...forecastData, ...sunEvents];
        combinedData.sort((a, b) => a.fullTime.localeCompare(b.fullTime));

        // MÁGICA AQUI: O evento do sol "copia" a temperatura, vento e ícone da hora mais próxima!
        for (let i = 0; i < combinedData.length; i++) {
            if (combinedData[i].isSunEvent) {
                let refTemp = 0; let refWind = ''; let refIcon = ''; let refColor = '';
                let found = false;
                
                // Procura a hora anterior
                for(let j = i-1; j >= 0; j--) {
                    if(!combinedData[j].isSunEvent) {
                        refTemp = combinedData[j].temp; refWind = combinedData[j].wind; refIcon = combinedData[j].icon; refColor = combinedData[j].color;
                        found = true; break;
                    }
                }
                // Se não achar (raro), procura a hora seguinte
                if(!found) {
                    for(let j = i+1; j < combinedData.length; j++) {
                        if(!combinedData[j].isSunEvent) {
                            refTemp = combinedData[j].temp; refWind = combinedData[j].wind; refIcon = combinedData[j].icon; refColor = combinedData[j].color;
                            break;
                        }
                    }
                }
                
                combinedData[i].temp = refTemp;
                combinedData[i].wind = refWind;
                combinedData[i].icon = refIcon;
                combinedData[i].color = refColor;
            }
        }

        renderHourlyForecast(combinedData);
        renderSunCard(weatherData);
        renderDailyForecast(weatherData, getWeatherStyle);
    }

    if (weatherData.current) {
        updateWindCard(weatherData.current);
    }

    showWeatherContent();
}

if (weatherApp && weatherHeader && searchForm && searchInput) {
    searchForm.addEventListener("submit", handleSearch);
}

// 🖱️ ARRASTAR O GRÁFICO COM O MOUSE (no toque o navegador já faz sozinho)
function enableDragScroll(element) {
    let startX = 0;
    let startScroll = 0;

    function drag(event) {
        element.scrollLeft = startScroll - (event.clientX - startX);
    }

    function stopDrag() {
        window.removeEventListener("pointermove", drag);
        window.removeEventListener("pointerup", stopDrag);
        element.style.cursor = "grab";
    }

    element.style.cursor = "grab";
    element.style.userSelect = "none";

    element.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;

        startX = event.clientX;
        startScroll = element.scrollLeft;
        element.style.cursor = "grabbing";

        window.addEventListener("pointermove", drag);
        window.addEventListener("pointerup", stopDrag);
    });
}

document.querySelectorAll(".forecast__scroll-wrapper").forEach(enableDragScroll);
