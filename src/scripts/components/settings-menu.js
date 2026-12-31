// 🛠️ MENU DE CONFIGURAÇÕES
import { preferences, savePreferences } from "../services/preferences.js";

const weatherApp = document.querySelector(".weather");
const openButton = document.querySelector(".weather__settings-button");
const modal = document.getElementById("settings-modal");
const closeButton = document.getElementById("settings-close");
const form = document.getElementById("settings-form");
const clearButton = document.getElementById("settings-clear");

export function applyMotion() {
    weatherApp.classList.toggle("weather--no-motion", !preferences.animations);
}

// Deixa os controles iguais ao que está salvo
function fillForm() {
    ["windUnit", "hourFormat"].forEach((name) => {
        form.elements[name].value = preferences[name];
    });
    ["autoTheme", "animations", "locationOnStart"].forEach((name) => {
        form.elements[name].checked = preferences[name];
    });
}

export function setupSettingsMenu({ onChange, onClearCities }) {
    applyMotion();

    openButton.addEventListener("click", () => {
        fillForm();
        clearButton.textContent = "Limpar cidades salvas";
        modal.showModal();
    });

    closeButton.addEventListener("click", () => modal.close());

    // Clique no fundo escuro fecha o menu
    modal.addEventListener("click", (event) => {
        if (event.target === modal) modal.close();
    });

    form.addEventListener("submit", (event) => event.preventDefault());

    form.addEventListener("change", (event) => {
        const { name, type, value, checked } = event.target;

        // Ao desligar o tema automático, o tema que está na tela continua
        if (name === "autoTheme" && !checked) {
            preferences.theme = weatherApp.classList.contains("weather--night") ? "night" : "day";
        }

        preferences[name] = type === "checkbox" ? checked : value;
        savePreferences();
        applyMotion();
        onChange();
    });

    clearButton.addEventListener("click", () => {
        onClearCities();
        clearButton.textContent = "Cidades removidas ✓";
    });
}
