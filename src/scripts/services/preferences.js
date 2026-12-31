// ⚙️ PREFERÊNCIAS DO USUÁRIO (salvas no navegador) E FORMATAÇÃO DOS VALORES
const STORAGE_KEY = "weather-premium";

const defaults = {
    unit: "celsius",       // "celsius" | "fahrenheit"
    windUnit: "kmh",       // "kmh" | "ms" | "mph"
    hourFormat: "24",      // "24" | "12"
    autoTheme: true,       // segue o dia/noite da cidade
    theme: "day",          // usado quando o tema automático está desligado
    animations: true,
    locationOnStart: true,
    lastCity: null,
    locationKey: null,     // qual cidade salva é a da localização do usuário
    favorites: [],
    recents: []
};

function loadPreferences() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return { ...defaults, ...saved };
    } catch {
        return { ...defaults };
    }
}

export const preferences = loadPreferences();

export function savePreferences() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
        // Sem espaço ou navegação privada: o app continua funcionando sem salvar
    }
}

// 🌡️ A API sempre manda °C e km/h; a conversão é feita só na hora de mostrar
export function convertTemp(celsius) {
    const value = preferences.unit === "fahrenheit" ? (celsius * 9) / 5 + 32 : celsius;
    return Math.round(value);
}

export const formatTemp = (celsius) => `${convertTemp(celsius)}º`;

const windUnits = {
    kmh: { factor: 1, label: "km/h" },
    ms: { factor: 1 / 3.6, label: "m/s" },
    mph: { factor: 0.621371, label: "mph" }
};

export const windLabel = () => windUnits[preferences.windUnit].label;

export function convertWind(kmh, decimals = 0) {
    const value = kmh * windUnits[preferences.windUnit].factor;
    return value.toFixed(decimals).replace(".", ",");
}

export const formatWind = (kmh, decimals = 0) => `${convertWind(kmh, decimals)} ${windLabel()}`;

// 🕒 Recebe "2026-12-31T15:05" ou "15:05"
export function formatClock(value, { compact = false } = {}) {
    const [hours, minutes] = value.slice(-5).split(":").map(Number);

    // Nunca devolve o texto original: ele vem da API e vai parar em um innerHTML
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return "--:--";

    if (preferences.hourFormat === "24") {
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }

    const period = hours < 12 ? "AM" : "PM";
    const hour12 = hours % 12 || 12;

    if (compact && minutes === 0) return `${hour12} ${period}`;
    return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

// Hora atual na cidade buscada, no formato "2026-12-31T15:05"
export function getCityNow(utcOffsetSeconds) {
    return new Date(Date.now() + utcOffsetSeconds * 1000).toISOString().slice(0, 16);
}
