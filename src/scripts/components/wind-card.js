// 🧭 CARD DO VENTO (usa a tableDirection e o rotateBus da bússola)
import { formatWind } from "../services/preferences.js";

export function updateWindCard(current) {
    const siglas = Object.keys(tableDirection);
    const posicao = Math.round(current.wind_direction_10m / 22.5) % siglas.length;

    document.getElementById("weather__velocity").textContent = ` ${formatWind(current.wind_speed_10m)}`;
    document.getElementById("weather__gusts").textContent = ` ${formatWind(current.wind_gusts_10m)}`;
    document.getElementById("weather-direction").textContent = ` ${siglas[posicao]}`;

    rotateBus(); // gira a agulha de acordo com a nova sigla
}
