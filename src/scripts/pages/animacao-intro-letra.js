const textsToAnimate = document.querySelectorAll("[data-split-letters]");

textsToAnimate.forEach((text) => {
    const letters = [...text.textContent.trim()];

    text.innerHTML = letters
        .map((letter, index) =>
            `<span class="intro__letter" style="--letter-index: ${index}">${letter}</span>`
        )
        .join("");
});