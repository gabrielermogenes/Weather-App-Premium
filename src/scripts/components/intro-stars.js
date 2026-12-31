const starsContainer = document.querySelector(".intro__stars");

if (starsContainer) {
    const totalStars = 100;
    const starsFragment = document.createDocumentFragment();

    for (let i = 0; i < totalStars; i++) {
        const star = document.createElement("span");

        const positionTop = Math.random() * 100;
        const positionLeft = Math.random() * 100;
        const size = Math.random() * 3 + 1;
        const opacity = Math.random() * 0.6 + 0.4;
        const animationDuration = Math.random() * 2 + 1.5;
        const animationDelay = Math.random() * 5;

        star.classList.add("intro__star");

        star.style.top = `${positionTop}%`;
        star.style.left = `${positionLeft}%`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.opacity = opacity;
        star.style.animationDuration = `${animationDuration}s`;
        star.style.animationDelay = `-${animationDelay}s`;

        starsFragment.appendChild(star);
    }

    starsContainer.appendChild(starsFragment);
}
