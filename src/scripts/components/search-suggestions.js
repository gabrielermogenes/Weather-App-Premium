// 🔎 SUGESTÕES DA BUSCA (aparecem enquanto a pessoa digita)
import { searchCities } from "../services/weather-api.js";
import { COUNTRIES, BRAZILIAN_STATES, BRAZILIAN_NAMES, OTHER_NAMES } from "../services/places.js";
import { getCityKey } from "./cities-card.js";

const searchForm = document.querySelector(".header__search");
const searchInput = document.getElementById("search-input");
const suggestionsList = document.getElementById("search-suggestions");

const MIN_LETTERS = 2;
const TYPING_DELAY = 200; // espera a pessoa parar de digitar antes de buscar
const MAX_SUGGESTIONS = 7;
const MAX_KNOWN_PLACES = 3; // países e estados, para sobrar lugar para as cidades

const BIG_CITY = 50000; // habitantes

const ICONS = { country: "fa-earth-americas", state: "fa-map", city: "fa-location-dot" };

let suggestions = [];
let activeIndex = -1; // sugestão marcada com as setas do teclado
let searchVersion = 0; // só a busca mais recente pode mexer na lista
let typingTimer = null;

// "São Tomé" → "sao tome", para achar mesmo sem acento
const simplify = (text) =>
    text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

// "Moscovo" → "Moscou". O país evita trocar a Nova Iorque do Maranhão
function translate(name, country) {
    const match = BRAZILIAN_NAMES.find(([apiName, , itsCountry]) => apiName === name && itsCountry === country);
    return match ? match[1] : name;
}

const translateCity = (city) => ({
    ...city,
    name: translate(city.name, city.country),
    region: translate(city.region, city.country)
});

// O contrário: quem digita "Moscou" precisa procurar "Moscovo" na API
const searchNames = [
    ...BRAZILIAN_NAMES.map(([apiName, brazilianName]) => [simplify(brazilianName), apiName]),
    ...Object.entries(OTHER_NAMES).map(([typedName, apiName]) => [simplify(typedName), apiName])
];

function getSearchName(typed, text) {
    const match = searchNames.find(([name]) => name === text || (text.length > 4 && name.startsWith(text)));
    return match ? match[1] : typed;
}

// Transforma uma linha do places.js em uma sugestão
function toPlace([label, capital, region, country, latitude, longitude], type) {
    const city = translateCity({ name: capital, region, country, latitude, longitude });

    return {
        // Quando a capital tem o mesmo nome (São Paulo, Singapura), basta a cidade
        type: label === city.name ? "city" : type,
        label,
        aliases: type === "country" ? [label, country] : [label], // "EUA" também acha Estados Unidos
        city
    };
}

const knownPlaces = [
    ...BRAZILIAN_STATES.map((row) => toPlace(row, "state")),
    ...COUNTRIES.map((row) => toPlace(row, "country"))
];

function findKnownPlaces(text) {
    const matches = knownPlaces.filter(
        ({ aliases }) => aliases.some((name) => ` ${simplify(name)}`.includes(` ${text}`)) // começo de qualquer palavra
    );

    const startsWithText = ({ label }) => simplify(label).startsWith(text);
    return matches.sort((a, b) => startsWithText(b) - startsWithText(a));
}

// 🌍 Junta países, estados e cidades, com o resultado mais provável em primeiro
export async function findPlaces(typed) {
    const text = simplify(typed);
    const known = findKnownPlaces(text);
    const cities = (await searchCities(getSearchName(typed, text))).map(({ population, ...result }) => {
        const city = translateCity(result);
        return { type: "city", label: city.name, aliases: [city.name], population, city };
    });

    // Os aliases fazem "EUA" valer como o nome exato dos Estados Unidos
    const isExact = ({ aliases }) => aliases.some((name) => simplify(name) === text);
    const exactKnown = known.filter(isExact);
    const otherKnown = known.filter((place) => !isExact(place)).slice(0, MAX_KNOWN_PLACES);

    // Cidade grande com o nome completo, mesmo em outro idioma ("Rome" → Roma), vem antes de "Romênia"
    const [firstCity] = cities;
    const isOtherLanguage = firstCity && text.length > 3 && !simplify(firstCity.label).startsWith(text);
    const cityFirst = firstCity?.population >= BIG_CITY && (isExact(firstCity) || isOtherLanguage);

    // Depois, cidades maiores do Brasil antes das de fora
    const isBigBrazilian = ({ city, population }) => city.country === "Brasil" && population >= BIG_CITY;
    const otherCities = [...cities].sort((a, b) => isBigBrazilian(b) - isBigBrazilian(a));

    const ordered = [...exactKnown, ...(cityFirst ? [firstCity] : []), ...otherKnown, ...otherCities];

    // Tira as repetidas
    const keys = new Set();
    return ordered
        .filter(({ type, city }) => {
            const key = `${type === "city" ? "" : type}${getCityKey(city)}`;
            return !keys.has(key) && keys.add(key);
        })
        .slice(0, MAX_SUGGESTIONS);
}

function getDescription({ type, city }) {
    if (type === "country") return `País (capital: ${city.name})`;
    if (type === "state") return `Estado (capital: ${city.name})`;
    return [city.region, city.country].filter(Boolean).join(", ");
}

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function setActive(index) {
    activeIndex = index;

    [...suggestionsList.children].forEach((item, i) => {
        item.setAttribute("aria-selected", i === index);
        if (i === index) item.scrollIntoView({ block: "nearest" });
    });

    if (index >= 0) searchInput.setAttribute("aria-activedescendant", `search-suggestion-${index}`);
    else searchInput.removeAttribute("aria-activedescendant");
}

// Uma linha só com um aviso, que não dá para escolher
function createMessage(text) {
    const item = createElement("li", "search-suggestions__message", text);
    item.setAttribute("role", "option");
    item.setAttribute("aria-disabled", "true");
    return item;
}

function openList(items) {
    suggestionsList.replaceChildren(...items);
    suggestionsList.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    setActive(-1);
}

function showSuggestions(places) {
    suggestions = places;

    const items = places.map((place, i) => {
        const item = createElement("li", "search-suggestions__item");
        item.id = `search-suggestion-${i}`;
        item.setAttribute("role", "option");

        const icon = createElement("i", `search-suggestions__icon fa-solid ${ICONS[place.type]}`);
        icon.setAttribute("aria-hidden", "true");

        const info = createElement("span", "search-suggestions__info");
        info.append(
            createElement("span", "search-suggestions__name", place.label),
            createElement("span", "search-suggestions__description", getDescription(place))
        );

        item.append(icon, info);
        return item;
    });

    openList(items.length ? items : [createMessage("Nenhum lugar com esse nome. Confira a escrita.")]);
}

export function closeSuggestions() {
    clearTimeout(typingTimer);
    searchVersion++; // uma busca que ainda está a caminho não abre a lista de novo
    suggestions = [];
    suggestionsList.hidden = true;
    suggestionsList.replaceChildren();
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.removeAttribute("aria-activedescendant");
    activeIndex = -1;
}

async function updateSuggestions() {
    const version = ++searchVersion;
    const typed = searchInput.value.trim();

    if (suggestionsList.hidden) openList([createMessage("Buscando...")]);

    try {
        const places = await findPlaces(typed);
        if (version === searchVersion) showSuggestions(places);
    } catch (error) {
        console.warn("Sugestões indisponíveis:", error);
        if (version === searchVersion) closeSuggestions(); // o Enter ainda busca e avisa se faltar internet
    }
}

export function setupSuggestions({ onSelect }) {
    const select = (index) => {
        const { city } = suggestions[index];
        closeSuggestions();
        onSelect(city);
    };

    const handleTyping = () => {
        clearTimeout(typingTimer);

        if (searchInput.value.trim().length < MIN_LETTERS) closeSuggestions();
        else typingTimer = setTimeout(updateSuggestions, TYPING_DELAY);
    };

    searchInput.addEventListener("input", handleTyping);
    searchInput.addEventListener("focus", handleTyping); // voltou para a busca com texto escrito

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !suggestionsList.hidden) {
            event.preventDefault(); // fecha a lista sem apagar o texto
            closeSuggestions();
        }

        if (!suggestions.length) return;

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const last = suggestions.length - 1;

            if (event.key === "ArrowDown") setActive(activeIndex >= last ? 0 : activeIndex + 1);
            else setActive(activeIndex <= 0 ? last : activeIndex - 1);
        }

        if (event.key === "Enter" && activeIndex >= 0) {
            event.preventDefault();
            select(activeIndex);
        }
    });

    // Sem isso o campo perde o foco e a lista some antes do clique
    suggestionsList.addEventListener("mousedown", (event) => event.preventDefault());

    suggestionsList.addEventListener("click", (event) => {
        const item = event.target.closest(".search-suggestions__item");
        if (item) select([...suggestionsList.children].indexOf(item));
    });

    searchForm.addEventListener("focusout", (event) => {
        if (!searchForm.contains(event.relatedTarget)) closeSuggestions();
    });
}
