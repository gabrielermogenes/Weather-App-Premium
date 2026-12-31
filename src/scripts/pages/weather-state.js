// 🧩 PÁGINA PRINCIPAL: busca os dados e manda cada card se desenhar
import { getWeather, getCityByCoords } from "../services/weather-api.js";
import { preferences, savePreferences, roundCoordinate } from "../services/preferences.js";
import { renderCurrentWeather } from "../components/current-weather-render.js";
import { renderHourlyForecast } from "../components/forecast-card-24h.js";
import { renderDailyForecast } from "../components/forecast-card-5dias.js";
import { renderSunCard } from "../components/golden-hour-sol.js";
import { updateWindCard } from "../components/wind-card.js";
import { renderDetails } from "../components/details-cards.js";
import { setupSettingsMenu } from "../components/settings-menu.js";
import { updateSky } from "../components/sky-scene.js";
import { findPlaces, setupSuggestions, closeSuggestions } from "../components/search-suggestions.js";
import { startEntrances } from "../components/entrance-effects.js";
import {
    getCityKey,
    addRecentCity,
    setLocationCity,
    toggleFavorite,
    updateFavoriteButton,
    renderCities
} from "../components/cities-card.js";

const weatherApp = document.querySelector(".weather");
const weatherHeader = document.querySelector(".weather__header");
const searchForm = document.querySelector(".header__search");
const searchInput = document.querySelector(".header__search-input");
const locationButton = document.querySelector(".header__search-button");
const statusText = document.querySelector(".header__status");
const unitButtons = document.querySelectorAll(".weather__temperature-button");
const themeButton = document.querySelector(".weather__theme-button");
const favoriteButton = document.querySelector(".weather__favorite-button");

let shown = null; // { city, data } que está na tela
let requestId = 0; // só o pedido mais recente pode mexer na tela

function setStatus(message) {
    statusText.textContent = message;
}

function showWeatherContent() {
    weatherHeader.classList.remove("weather__header--centered");
    weatherApp.classList.add("weather--has-data");
}

function applyTheme() {
    const hour = new Date().getHours();
    const isDayNow = shown ? Boolean(shown.data.current.is_day) : hour >= 6 && hour < 18; // sem cidade, usa o relógio
    const isDay = preferences.autoTheme ? isDayNow : preferences.theme === "day";

    weatherApp.classList.toggle("weather--day", isDay);
    weatherApp.classList.toggle("weather--night", !isDay);
    updateThemeButton(); // vem do theme-toggle.js
    renderSky();
}

// O céu mostra o tempo da cidade, no tema (dia ou noite) que está na tela
function renderSky() {
    const current = shown?.data.current;

    updateSky({
        code: current?.weather_code ?? 0,
        isDay: weatherApp.classList.contains("weather--day"),
        windSpeed: current?.wind_speed_10m,
        windDirection: current?.wind_direction_10m
    });
}

function renderFavorites() {
    updateFavoriteButton(shown?.city);
    renderCities({
        activeKey: shown ? getCityKey(shown.city) : "",
        onSelect: selectCity,
        onToggle: (city) => {
            toggleFavorite(city);
            renderFavorites();
        }
    });
}

function selectCity(city) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadCity(city);
}

function renderAll() {
    if (!shown) return;

    const { city, data } = shown;

    renderCurrentWeather(data, city, getCityKey(city) === preferences.locationKey);
    renderHourlyForecast(data);
    renderDailyForecast(data);
    updateWindCard(data.current);
    renderSunCard(data);
    renderDetails(data);
    renderFavorites();
    applyTheme();
}

// 🌍 Busca o tempo de uma cidade e mostra na tela
async function loadCity(city) {
    const id = ++requestId;
    setStatus("Carregando...");

    try {
        const data = await getWeather(city.latitude, city.longitude);
        if (id !== requestId) return;

        shown = { city, data };
        preferences.lastCity = city;
        savePreferences();
        addRecentCity(city);

        showWeatherContent(); // antes de desenhar, para os gráficos terem tamanho
        renderAll();
        setStatus("");
        setTimeout(startEntrances, 300); // depois que o header sobe e os cards têm conteúdo
    } catch (error) {
        console.error(error);
        if (id === requestId) setStatus("Não foi possível carregar o tempo. Verifique sua internet.");
    }
}

// 📍 Usa a localização do aparelho
function getPosition() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error("Sem geolocalização"));
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: 10 * 60 * 1000 });
    });
}

async function loadMyLocation(fallbackCity) {
    const id = ++requestId;

    try {
        const { coords } = await getPosition();
        if (id !== requestId) return; // o usuário já buscou outra cidade

        const city = await getCityByCoords(roundCoordinate(coords.latitude), roundCoordinate(coords.longitude));
        if (id !== requestId) return;

        setLocationCity(city);
        await loadCity(city);
    } catch {
        if (id !== requestId) return;

        if (fallbackCity) await loadCity(fallbackCity);
        else setStatus("Não consegui sua localização. Digite uma cidade e aperte Enter.");
    }
}

// 🔍 Mostra a cidade escolhida na busca
function chooseCity(city) {
    searchInput.value = "";
    searchInput.blur();
    return loadCity(city);
}

// Enter sem escolher uma sugestão: usa a primeira da lista
async function handleSearch(event) {
    event.preventDefault();
    closeSuggestions();
    const name = searchInput.value.trim();
    if (!name) return;

    const id = ++requestId;
    setStatus("Buscando...");

    try {
        const [place] = await findPlaces(name);
        if (id !== requestId) return;

        if (!place) {
            setStatus("Cidade não encontrada. Confira o nome.");
            return;
        }

        await chooseCity(place.city);
    } catch (error) {
        console.error(error);
        if (id === requestId) setStatus("Não foi possível buscar. Verifique sua internet.");
    }
}

// 🌡️ Troca entre °C e °F
function showSelectedUnit() {
    unitButtons.forEach((button) => {
        const isSelected = button.dataset.unit === preferences.unit;
        button.classList.toggle("weather__temperature-button--active", isSelected);
        button.setAttribute("aria-pressed", isSelected);
    });
}

unitButtons.forEach((button) => {
    button.addEventListener("click", () => {
        preferences.unit = button.dataset.unit;
        savePreferences();
        showSelectedUnit();
        renderAll();
    });
});

// Escolher o tema no botão desliga o automático (o theme-toggle.js troca a classe antes)
themeButton.addEventListener("click", () => {
    preferences.autoTheme = false;
    preferences.theme = weatherApp.classList.contains("weather--night") ? "night" : "day";
    savePreferences();
    renderSky();
});

searchForm.addEventListener("submit", handleSearch);
setupSuggestions({ onSelect: chooseCity });

setupSettingsMenu({
    onChange: () => {
        applyTheme();
        renderAll();
    },
    onClearCities: () => {
        preferences.favorites = [];
        preferences.recents = shown ? [shown.city] : [];
        savePreferences();
        if (shown) renderFavorites();
    }
});

favoriteButton.addEventListener("click", () => {
    if (!shown) {
        setStatus("Escolha uma cidade primeiro.");
        return;
    }

    toggleFavorite(shown.city);
    renderFavorites();
});

locationButton.addEventListener("click", () => {
    setStatus("Procurando sua localização...");
    loadMyLocation();
});

// 🖱️ ARRASTAR OS GRÁFICOS COM O MOUSE (no toque o navegador já faz sozinho)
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

// 🚀 COMO O APP COMEÇA
async function start() {
    const lastCity = preferences.lastCity;

    showSelectedUnit();
    applyTheme();

    // Quem já usou o app começa com o header no topo; quem é novo, no meio
    if (lastCity) weatherHeader.classList.remove("weather__header--centered");
    requestAnimationFrame(() => requestAnimationFrame(() => weatherApp.classList.add("weather--ready")));

    if (!lastCity) {
        if (preferences.locationOnStart) {
            setStatus("Permita a localização ou digite uma cidade.");
            await loadMyLocation();
        }
        return;
    }

    // Só usa a localização sem perguntar se a permissão já foi dada
    const permission = await navigator.permissions?.query({ name: "geolocation" }).catch(() => null);

    if (preferences.locationOnStart && permission?.state === "granted") await loadMyLocation(lastCity);
    else await loadCity(lastCity);
}

start();
