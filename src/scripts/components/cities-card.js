// ⭐ FAVORITOS E CIDADES RECENTES
import { preferences, savePreferences, formatTemp } from "../services/preferences.js";
import { getCurrentTemps } from "../services/weather-api.js";

const citiesList = document.getElementById("cities-list");
const favoriteButton = document.querySelector(".weather__favorite-button");

const MAX_RECENTS = 5;
const TEMPS_LIFETIME = 10 * 60 * 1000; // busca as temperaturas de novo depois de 10 min
const temps = new Map(); // chave da cidade → { value, time }
let listVersion = 0;

// Duas cidades são a mesma quando nome, estado e país são iguais
export const getCityKey = (city) => `${city.name}|${city.region}|${city.country}`.toLowerCase();

const isFavorite = (key) => preferences.favorites.some((city) => getCityKey(city) === key);

export function addRecentCity(city) {
    const key = getCityKey(city);
    if (preferences.recents.some((item) => getCityKey(item) === key)) return; // não muda a ordem da lista

    preferences.recents = [city, ...preferences.recents].slice(0, MAX_RECENTS);
    savePreferences();
}

// Guarda qual cidade é a da localização e tira a anterior da lista
export function setLocationCity(city) {
    const key = getCityKey(city);
    const oldKey = preferences.locationKey;

    if (oldKey && oldKey !== key) {
        preferences.recents = preferences.recents.filter((item) => getCityKey(item) !== oldKey);
    }

    preferences.locationKey = key;
    savePreferences();
}

export function toggleFavorite(city) {
    const key = getCityKey(city);

    preferences.favorites = isFavorite(key)
        ? preferences.favorites.filter((item) => getCityKey(item) !== key)
        : [...preferences.favorites, city];

    // Quem deixa de ser favorita continua na lista como recente
    if (!isFavorite(key)) addRecentCity(city);
    savePreferences();
}

export function updateFavoriteButton(city) {
    const active = Boolean(city) && isFavorite(getCityKey(city));
    const label = active ? "Remover dos favoritos" : "Adicionar aos favoritos";

    favoriteButton.querySelector("i").className = `${active ? "fa-solid" : "fa-regular"} fa-star`;
    favoriteButton.classList.toggle("weather__favorite-button--active", active);
    favoriteButton.setAttribute("aria-pressed", active);
    favoriteButton.setAttribute("aria-label", label);
    favoriteButton.title = label;
}

// Os nomes vêm de serviços externos, por isso entram como texto e nunca como HTML
function createElement(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function createIcon(className) {
    const icon = createElement("i", className);
    icon.setAttribute("aria-hidden", "true");
    return icon;
}

function createRow(city, { activeKey, onSelect, onToggle }) {
    const key = getCityKey(city);
    const favorite = isFavorite(key);
    const item = createElement("li", `cities__item${key === activeKey ? " cities__item--active" : ""}`);

    const select = createElement("button", "cities__select");
    select.type = "button";
    select.addEventListener("click", () => onSelect(city));

    const name = createElement("span", "cities__name", city.name);
    if (key === preferences.locationKey) name.append(createIcon("fa-solid fa-location-dot"));

    const info = createElement("span", "cities__info");
    info.append(name, createElement("span", "cities__country", city.country));

    const temp = createElement("span", "cities__temp", temps.has(key) ? formatTemp(temps.get(key).value) : "--");
    select.append(info, temp);

    const star = createElement("button", `cities__star${favorite ? " cities__star--active" : ""}`);
    star.type = "button";
    star.setAttribute(
        "aria-label",
        `${favorite ? "Remover" : "Adicionar"} ${city.name} ${favorite ? "dos" : "aos"} favoritos`
    );
    star.setAttribute("aria-pressed", favorite);
    star.append(createIcon(`${favorite ? "fa-solid" : "fa-regular"} fa-star`));
    star.addEventListener("click", () => onToggle(city));

    item.append(select, star);
    return item;
}

// Favoritas primeiro, depois as recentes
function getListedCities() {
    const recents = preferences.recents.filter((city) => !isFavorite(getCityKey(city)));
    return [...preferences.favorites, ...recents];
}

export async function renderCities(options) {
    const version = ++listVersion;
    const cities = getListedCities();
    const draw = () => citiesList.replaceChildren(...cities.map((city) => createRow(city, options)));

    draw();

    const outdated = cities.filter((city) => {
        const saved = temps.get(getCityKey(city));
        return !saved || Date.now() - saved.time > TEMPS_LIFETIME;
    });
    if (!outdated.length) return;

    try {
        const values = await getCurrentTemps(outdated);
        outdated.forEach((city, i) => temps.set(getCityKey(city), { value: values[i], time: Date.now() }));
        if (version === listVersion) draw();
    } catch (error) {
        console.warn("Não foi possível atualizar as temperaturas da lista", error);
    }
}
