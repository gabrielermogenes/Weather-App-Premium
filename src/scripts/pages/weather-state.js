import {
    searchCity,
    getWeather
} from "../services/weather-api.js";

const weatherApp = document.querySelector(".weather");
const weatherHeader = document.querySelector(".weather__header");
const searchForm = document.querySelector(".header__search");
const searchInput = document.querySelector(".header__search-input");

function showWeatherContent() {
    weatherHeader.classList.remove("weather__header--centered");
    weatherApp.classList.add("weather--has-data");
}

async function handleSearch(event) {
    event.preventDefault();

    const city = searchInput.value.trim();

    if (!city) {
        return;
    }


    const location = await searchCity(city);

    console.log(location);

     if (!location) {
        console.log("Cidade não encontrada");
        return;
    }

    const weatherData = await getWeather(
        location.latitude,
        location.longitude
    );

    console.log(weatherData);

    console.log(
    "Temperatura:",
    weatherData.current.temperature_2m
);

    showWeatherContent();
}

if (weatherApp && weatherHeader && searchForm && searchInput) {
    searchForm.addEventListener("submit", handleSearch);
}