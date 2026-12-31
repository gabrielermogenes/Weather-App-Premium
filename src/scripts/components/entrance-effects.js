// ✨ ENTRADA DOS CARDS (biblioteca AOS: https://michalsnik.github.io/aos/)
let started = false;

export function startEntrances() {
    const animated = document.querySelectorAll("[data-aos]");

    // Se a biblioteca não carregar (sem internet), os cards aparecem sem animação
    if (!window.AOS) {
        animated.forEach((element) => element.removeAttribute("data-aos"));
        return;
    }

    if (started) {
        window.AOS.refresh(); // a altura dos cards pode ter mudado
        return;
    }

    started = true;
    window.AOS.init({
        duration: 700,
        easing: "ease-out-cubic",
        once: true,  // anima só na primeira vez que aparece
        offset: 20,
        disable: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
    });
}
