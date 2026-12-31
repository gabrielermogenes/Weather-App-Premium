// src/scripts/components/forecast-card-24h.js (ou o nome que escolher)

export function renderHourlyForecast(forecastData) {
    // forecastData agora vem da API, por isso já não precisamos daquela lista falsa (dummy data) aqui dentro.

    const chartHeight = 90;
    const itemWidth = 72;
    
    // Calcula as temperaturas máxima e mínima para a escala do gráfico
    const minTemp = Math.min(...forecastData.map(d => d.temp));
    const maxTemp = Math.max(...forecastData.map(d => d.temp));
    const tempRange = (maxTemp - minTemp) || 1; 

    let svgPath = '';
    let htmlContent = '';

    forecastData.forEach((hour, index) => {
        const padding = 25; 
        const availableHeight = chartHeight - (padding * 2);
        
        // Posição Y (Altura do ponto da temperatura)
        const yPos = padding + availableHeight - ((hour.temp - minTemp) / tempRange) * availableHeight;
        
        // Posição X (Meio do bloco)
        const xPos = (index * itemWidth) + (itemWidth / 2);

        // Desenha a linha
        if (index === 0) {
            svgPath += `M ${xPos},${yPos}`; 
        } else {
            svgPath += ` L ${xPos},${yPos}`; 
        }

        // Monta o HTML injetando o "top" dinâmico
        htmlContent += `
            <div class="forecast__hourly-item">
                <div class="forecast__item-top">
                    <span class="forecast__item-temp" style="top: ${yPos - 22}px;">${Math.round(hour.temp)}°</span>
                </div>
                <div class="forecast__item-bottom">
                    <i class="forecast__item-icon fa-solid ${hour.icon}"></i>
                    <span class="forecast__item-wind">${hour.wind} km/h</span>
                    <span class="forecast__item-time">${hour.time}</span>
                </div>
            </div>
        `;
    });

    const svgElement = document.getElementById('hourly-svg');
    const listElement = document.getElementById('hourly-list');

    // Se os elementos não existirem no HTML, paramos a função para não dar erro
    if (!svgElement || !listElement) return;

    // Aplica a largura correta para que o SVG role junto com o container
    const totalWidth = forecastData.length * itemWidth;
    svgElement.setAttribute('width', totalWidth);
    svgElement.setAttribute('viewBox', `0 0 ${totalWidth} ${chartHeight}`);
    
    // Injeta a linha e os itens no DOM
    svgElement.innerHTML = `<path d="${svgPath}"></path>`;
    listElement.innerHTML = htmlContent;
}