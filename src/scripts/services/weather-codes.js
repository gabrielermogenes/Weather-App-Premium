// 🎨 TRADUZ O CÓDIGO DO TEMPO DA API EM ÍCONE, COR E TEXTO
const groups = [
    { codes: [0], icon: ["fa-solid fa-sun", "fa-solid fa-moon"], color: ["#FFD700", "#F1F1F1"], text: ["Ensolarado", "Céu limpo"], sky: "céu limpo" },
    { codes: [1], icon: ["fa-solid fa-cloud-sun", "fa-solid fa-cloud-moon"], color: ["#CCCCCC"], text: ["Predominantemente limpo"], sky: "céu quase limpo" },
    { codes: [2], icon: ["fa-solid fa-cloud-sun", "fa-solid fa-cloud-moon"], color: ["#CCCCCC"], text: ["Parcialmente nublado"], sky: "céu parcialmente nublado" },
    { codes: [3], icon: ["fa-solid fa-cloud"], color: ["#CCCCCC"], text: ["Nublado"], sky: "céu nublado" },
    { codes: [45, 48], icon: ["fa-solid fa-smog"], color: ["#CCCCCC"], text: ["Neblina"], sky: "neblina" },
    { codes: [51, 53, 55, 56, 57], icon: ["fa-solid fa-cloud-rain"], color: ["#4A90E2"], text: ["Garoa"], sky: "garoa" },
    { codes: [61, 63, 65, 66, 67], icon: ["fa-solid fa-cloud-rain"], color: ["#4A90E2"], text: ["Chuva"], sky: "chuva" },
    { codes: [71, 73, 75, 77], icon: ["fa-regular fa-snowflake"], color: ["#FFFFFF"], text: ["Neve"], sky: "neve" },
    { codes: [80, 81, 82], icon: ["fa-solid fa-cloud-showers-heavy"], color: ["#4A90E2"], text: ["Pancadas de chuva"], sky: "pancadas de chuva" },
    { codes: [85, 86], icon: ["fa-regular fa-snowflake"], color: ["#FFFFFF"], text: ["Pancadas de neve"], sky: "pancadas de neve" },
    { codes: [95, 96, 99], icon: ["fa-solid fa-cloud-bolt"], color: ["#9B59B6"], text: ["Tempestade"], sky: "tempestade" }
];

export function getWeatherStyle(weatherCode, isDay) {
    const group = groups.find((item) => item.codes.includes(weatherCode)) ?? groups[3];
    const pick = (list) => (isDay ? list[0] : list[1] ?? list[0]);

    return { icon: pick(group.icon), color: pick(group.color), text: pick(group.text), sky: group.sky };
}
