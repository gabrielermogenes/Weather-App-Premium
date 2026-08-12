const temperatureButtons = document.querySelectorAll(
  ".weather__temperature-button"
);

let selectedUnit = "celsius";

temperatureButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedUnit = button.dataset.unit;

    temperatureButtons.forEach((temperatureButton) => {
      const isSelected = temperatureButton === button;

      temperatureButton.classList.toggle(
        "weather__temperature-button--active",
        isSelected
      );

      temperatureButton.setAttribute("aria-pressed", isSelected);
    });

    // Futuramente:
    // renderWeatherTemperatures(selectedUnit);
  });
});