const introSection = document.querySelector("#intro");
const introStartButton = document.querySelector(".intro__button");

function hideIntro() {
    introSection.classList.add("intro--hidden");
}

if (introSection && introStartButton) {
    introStartButton.addEventListener("click", hideIntro);
}
