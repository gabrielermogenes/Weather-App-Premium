const weatherApp = document.querySelector(".weather");
const weatherHeader = document.querySelector(".weather__header");
const searchForm = document.querySelector(".header__search");
const searchInput = document.querySelector(".header__search-input");

function showWeatherContent() {
    weatherHeader.classList.remove("weather__header--centered");
    weatherApp.classList.add("weather--has-data");
}

function handleSearch(event) {
    event.preventDefault();

    const city = searchInput.value.trim();

    if (!city) {
        return;
    }

    showWeatherContent();
}

if (weatherApp && weatherHeader && searchForm && searchInput) {
    searchForm.addEventListener("submit", handleSearch);
}

// script para estudo