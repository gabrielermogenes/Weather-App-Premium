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

// 📍 2 casas decimais são cerca de 1 km: o tempo é o mesmo e o endereço exato não aparece
export const roundCoordinate = (value) => Math.round(value * 100) / 100;

const OPTIONS = {
    unit: ["celsius", "fahrenheit"],
    windUnit: ["kmh", "ms", "mph"],
    hourFormat: ["24", "12"],
    theme: ["day", "night"]
};
const SWITCHES = ["autoTheme", "animations", "locationOnStart"];

const isCoordinate = (value, limit) => Number.isFinite(value) && Math.abs(value) <= limit;
const toText = (value) => (typeof value === "string" ? value : "");

// Devolve a cidade só com os campos esperados, ou null se ela não servir
function cleanCity(city) {
    const name = toText(city?.name);
    if (!name || !isCoordinate(city.latitude, 90) || !isCoordinate(city.longitude, 180)) return null;

    return {
        name,
        region: toText(city.region),
        country: toText(city.country),
        latitude: roundCoordinate(city.latitude),
        longitude: roundCoordinate(city.longitude)
    };
}

const cleanCities = (cities) => (Array.isArray(cities) ? cities.map(cleanCity).filter(Boolean) : []);

// 🛡️ O que está salvo pode ter sido alterado ou corrompido: cada campo é conferido,
// e o que estiver errado volta para o padrão sem perder o resto
function cleanPreferences(saved) {
    const clean = { ...defaults };

    for (const [name, values] of Object.entries(OPTIONS)) {
        if (values.includes(saved?.[name])) clean[name] = saved[name];
    }
    for (const name of SWITCHES) {
        if (typeof saved?.[name] === "boolean") clean[name] = saved[name];
    }

    clean.lastCity = cleanCity(saved?.lastCity);
    clean.locationKey = toText(saved?.locationKey) || null;
    clean.favorites = cleanCities(saved?.favorites);
    clean.recents = cleanCities(saved?.recents);

    return clean;
}

function loadPreferences() {
    try {
        return cleanPreferences(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
        return { ...defaults };
    }
}

export const preferences = loadPreferences();
savePreferences(); // guarda já a versão conferida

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
