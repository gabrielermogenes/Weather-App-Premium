// 🎨 TRADUZ O CÓDIGO DO TEMPO DA API EM ÍCONE E TEXTO
// "icon" e "text" têm [dia, noite]; com um item só, vale para os dois
const groups = [
    { codes: [0], icon: ["sun", "moon"], text: ["Ensolarado", "Céu limpo"], sky: "céu limpo" },
    { codes: [1], icon: ["partly-day", "partly-night"], text: ["Predominantemente limpo"], sky: "céu quase limpo" },
    {
        codes: [2],
        icon: ["partly-day", "partly-night"],
        text: ["Parcialmente nublado"],
        sky: "céu parcialmente nublado"
    },
    { codes: [3], icon: ["cloud"], text: ["Nublado"], sky: "céu nublado" },
    { codes: [45, 48], icon: ["fog"], text: ["Neblina"], sky: "neblina" },
    { codes: [51, 53, 55, 56, 57], icon: ["drizzle"], text: ["Garoa"], sky: "garoa" },
    { codes: [61, 63, 65, 66, 67], icon: ["rain"], text: ["Chuva"], sky: "chuva" },
    { codes: [71, 73, 75, 77], icon: ["snow"], text: ["Neve"], sky: "neve" },
    { codes: [80, 81, 82], icon: ["showers"], text: ["Pancadas de chuva"], sky: "pancadas de chuva" },
    { codes: [85, 86], icon: ["snow"], text: ["Pancadas de neve"], sky: "pancadas de neve" },
    { codes: [95, 96, 99], icon: ["storm"], text: ["Tempestade"], sky: "tempestade" }
];

export function getWeatherStyle(weatherCode, isDay) {
    const group = groups.find((item) => item.codes.includes(weatherCode)) ?? groups[3];
    const pick = (list) => (isDay ? list[0] : (list[1] ?? list[0]));

    return {
        icon: `./src/assets/img/svgs/weather/${pick(group.icon)}.svg`,
        text: pick(group.text),
        sky: group.sky
    };
}

// O texto alternativo diz o tempo para quem usa leitor de tela
export const weatherIcon = (style, className) =>
    `<img class="${className}" src="${style.icon}" alt="${style.text}" draggable="false">`;
