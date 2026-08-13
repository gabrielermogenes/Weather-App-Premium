const weather = document.querySelector(".weather");
const themeButton = document.querySelector(".weather__theme-button");
const themeIcon = document.querySelector(".weather__theme-icon");

function updateThemeButton() {
    const isNight = weather.classList.contains("weather--night");

    themeIcon.classList.toggle("fa-moon", isNight);
    themeIcon.classList.toggle("fa-sun", !isNight);

    const buttonText = isNight
        ? "Ativar modo diurno"
        : "Ativar modo noturno";

    themeButton.setAttribute("aria-label", buttonText);
    themeButton.setAttribute("title", buttonText);
}

function animateThemeIcon() {
    themeIcon.classList.remove("weather__theme-icon--changing");

    /*
     * Força o navegador a reconhecer a remoção da classe
     * antes de adicioná-la novamente.
     */
    void themeIcon.offsetWidth;

    themeIcon.classList.add("weather__theme-icon--changing");
}

function toggleTheme() {
    const isDay = weather.classList.contains("weather--day");

    if (isDay) {
        weather.classList.remove("weather--day");
        weather.classList.add("weather--night");
    } else {
        weather.classList.remove("weather--night");
        weather.classList.add("weather--day");
    }

    updateThemeButton();
    animateThemeIcon();
}

if (weather && themeButton && themeIcon) {
    updateThemeButton();

    themeButton.addEventListener("click", toggleTheme);

    themeIcon.addEventListener("animationend", () => {
        themeIcon.classList.remove("weather__theme-icon--changing");
    });
}