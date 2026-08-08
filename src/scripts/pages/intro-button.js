const intro = document.querySelector("#intro");
const introButton = document.querySelector("#intro-button");

introButton.addEventListener("click", () => {
  intro.classList.add("intro--hidden");
});