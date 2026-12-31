// 🌌 FUNDO ANIMADO: o céu acompanha o tempo e o vento reais da cidade
const weatherApp = document.querySelector(".weather");
const canvas = document.getElementById("sky-scene");
const context = canvas.getContext("2d");

const random = (min, max) => min + Math.random() * (max - min);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktop = window.matchMedia("(min-width: 1080px)"); // o mesmo valor do desktop.css
const MIN_FRAME_TIME = 12; // em ms: monitor de 144 Hz desenha 72 vezes por segundo, o de 60 Hz continua em 60

// Para ver um cenário sem esperar o tempo mudar: index.html?cena=chuva
const testScenes = {
    sol: [0, 1],
    noite: [0, 0],
    nuvens: [3, 1],
    neblina: [45, 1],
    chuva: [65, 1],
    neve: [75, 0],
    tempestade: [95, 0]
};
const requestedScene = new URLSearchParams(location.search).get("cena");
// hasOwn: sem ele, "?cena=constructor" pegaria uma função do próprio JavaScript e travaria o app
const testScene = Object.hasOwn(testScenes, requestedScene) ? testScenes[requestedScene] : null;

let width = 0;
let height = 0;
let scene = {};
let sceneKey = "";
let wind = 0; // negativo sopra para a esquerda, positivo para a direita
let frame = null;
let lastTime = 0;
let glassCards = [];
let fadeTimer = null;

let stars = [];
let leaves = [];
let clouds = [];
let drops = [];
let splashes = [];
let flakes = [];
let shootingStar = null;
let nextShootingStar = 4;
let lightning = 0;
let nextLightning = 3;

// 🔎 QUAIS ELEMENTOS CADA TIPO DE TEMPO TEM (0 = nada, 1 = máximo)
function getScene(code, isDay) {
    const clear = isDay ? { name: "sun", rays: 1, leaves: 1 } : { name: "night", stars: 1 };

    if (code <= 1) return clear;
    if (code === 2) return isDay ? { ...clear, rays: 0.7, clouds: 0.5 } : { ...clear, stars: 0.7, clouds: 0.35 };
    if (code === 3) return { name: isDay ? "cloud" : "cloud-night", clouds: 1, stars: isDay ? 0 : 0.2 };
    if (code <= 48) return { name: isDay ? "cloud" : "cloud-night", clouds: 0.6, fog: 1 };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86)
        return { name: isDay ? "cloud" : "cloud-night", clouds: 0.6, snow: 1 };

    const intensity = code <= 57 ? 0.35 : [61, 66, 80].includes(code) ? 0.6 : 1; // garoa, chuva leve, chuva forte
    return { name: isDay ? "rain" : "rain-night", clouds: 0.7, rain: intensity, lightning: code >= 95 ? 1 : 0 };
}

// ☁️ Desenho da nuvem, feito uma vez só e reaproveitado
const cloudImage = document.createElement("canvas");
function drawCloudImage() {
    cloudImage.width = 480;
    cloudImage.height = 240;
    const brush = cloudImage.getContext("2d");
    const puffs = [
        [120, 150, 85],
        [200, 110, 100],
        [290, 120, 95],
        [365, 155, 80],
        [240, 165, 75]
    ];

    puffs.forEach(([x, y, radius]) => {
        const gradient = brush.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, "rgba(215, 230, 245, 0.5)");
        gradient.addColorStop(1, "rgba(215, 230, 245, 0)");
        brush.fillStyle = gradient;
        brush.fillRect(0, 0, 480, 240);
    });
}

// 🌱 CRIA OS ELEMENTOS DO CENÁRIO
const newDrop = () => {
    const depth = random(0.45, 1); // gotas "perto" são maiores, mais rápidas e mais claras
    return { x: random(-0.2, 1.2) * width, y: random(-1, 1) * height, depth };
};

const newLeaf = (anywhere) => ({
    x: random(-0.1, 1.1) * width,
    y: anywhere ? random(0, height) : -30,
    size: random(7, 14),
    speed: random(26, 52),
    sway: random(18, 46),
    phase: random(0, 6.28),
    angle: random(0, 6.28),
    spin: random(-1.1, 1.1),
    color: ["#8fc65a", "#b7cf4f", "#e2b33c", "#e08a3a"][Math.floor(random(0, 4))]
});

function createElements() {
    const area = width * height;
    const list = (amount, create) => Array.from({ length: Math.round(amount) }, create);

    // As estrelas giram devagar em volta de um ponto abaixo da tela, como no céu de verdade
    const reach = Math.hypot(width / 2, height * 1.1);
    stars = list(Math.min((Math.PI * reach * reach) / 4200, 1400) * (scene.stars ?? 0), () => ({
        distance: Math.sqrt(Math.random()) * reach,
        angle: random(0, 6.28),
        size: Math.random() < 0.08 ? random(1.4, 2.1) : random(0.5, 1.2),
        phase: random(0, 6.28),
        twinkle: random(0.6, 2.4),
        color: ["#ffffff", "#cfe0ff", "#ffeccc"][Math.floor(random(0, 3))]
    }));

    leaves = list(Math.min(Math.max(area / 42000, 9), 32) * (scene.leaves ?? 0), () => newLeaf(true));
    drops = list(Math.min(area / 2400, 560) * (scene.rain ?? 0), newDrop);
    flakes = list(Math.min(area / 8000, 170) * (scene.snow ?? 0), () => ({
        x: random(0, width),
        y: random(0, height),
        size: random(1, 3.4),
        phase: random(0, 6.28)
    }));
    clouds = list((scene.clouds ?? 0) * 7 + (scene.fog ?? 0) * 6, (_, i) => {
        const low = i >= (scene.clouds ?? 0) * 7; // a neblina fica embaixo
        return {
            x: random(-0.3, 1) * width,
            y: low ? random(0.45, 0.85) * height : random(-0.12, 0.28) * height,
            scale: low ? random(2, 3.2) : random(0.9, 2),
            speed: random(4, 11),
            alpha: (low ? 0.5 : random(0.35, 0.7)) * (scene.rain ? 0.45 : 1) // nuvem de chuva é mais escura
        };
    });
    splashes = [];
    shootingStar = null;
    lightning = 0;
}

// 🌟 NOITE
function drawStars(time, delta) {
    const pivotX = width / 2;
    const pivotY = height * 1.1;

    stars.forEach((star) => {
        const angle = star.angle + time * 0.012;
        const x = pivotX + Math.cos(angle) * star.distance;
        const y = pivotY + Math.sin(angle) * star.distance;
        if (y > height || x < 0 || x > width) return;

        context.globalAlpha = 0.55 + 0.4 * Math.sin(time * star.twinkle + star.phase);
        context.fillStyle = star.color;
        context.beginPath();
        context.arc(x, y, star.size, 0, 6.28);
        context.fill();
    });
    context.globalAlpha = 1;

    // De vez em quando passa uma estrela cadente
    nextShootingStar -= delta;
    if (nextShootingStar <= 0 && scene.stars > 0.5) {
        shootingStar = { x: random(0.1, 0.7) * width, y: random(0.02, 0.3) * height, life: 0 };
        nextShootingStar = random(6, 13);
    }
    if (!shootingStar) return;

    shootingStar.life += delta / 0.9;
    if (shootingStar.life >= 1) {
        shootingStar = null;
        return;
    }

    const x = shootingStar.x + shootingStar.life * 420;
    const y = shootingStar.y + shootingStar.life * 170;
    const trail = context.createLinearGradient(x, y, x - 130, y - 53);
    trail.addColorStop(0, `rgba(255, 255, 255, ${Math.sin(shootingStar.life * Math.PI)})`);
    trail.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.strokeStyle = trail;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - 130, y - 53);
    context.stroke();
}

// ☀️ RAIOS DE SOL
function drawRays(time) {
    const sunX = width * 0.86;
    const sunY = -height * 0.06;
    const length = Math.hypot(width, height) * 1.05;

    context.globalCompositeOperation = "lighter";

    const glow = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.max(width, height) * 0.5);
    glow.addColorStop(0, `rgba(255, 225, 150, ${0.55 * scene.rays})`);
    glow.addColorStop(0.35, `rgba(255, 205, 120, ${0.16 * scene.rays})`);
    glow.addColorStop(1, "rgba(255, 200, 110, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    const beam = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, length);
    beam.addColorStop(0, "rgba(255, 226, 160, 0.5)");
    beam.addColorStop(0.5, "rgba(255, 220, 150, 0.2)");
    beam.addColorStop(1, "rgba(255, 220, 150, 0)");
    context.fillStyle = beam;

    for (let i = 0; i < 8; i++) {
        const angle = 1.5 + i * 0.21 + Math.sin(time * 0.16 + i * 1.7) * 0.05;
        const strength = (0.5 + 0.5 * Math.sin(time * 0.45 + i * 2.1)) * scene.rays;

        // Três triângulos, um dentro do outro, deixam a borda do raio macia
        [0.075, 0.05, 0.025].forEach((spread) => {
            context.globalAlpha = 0.05 + strength * 0.13;
            context.beginPath();
            context.moveTo(sunX, sunY);
            context.lineTo(sunX + Math.cos(angle - spread) * length, sunY + Math.sin(angle - spread) * length);
            context.lineTo(sunX + Math.cos(angle + spread) * length, sunY + Math.sin(angle + spread) * length);
            context.fill();
        });
    }

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
}

// 🍃 FOLHAS
function drawLeaves(time, delta) {
    leaves.forEach((leaf, i) => {
        leaf.y += leaf.speed * delta;
        leaf.x += (wind * 2.2 + Math.cos(time * 0.9 + leaf.phase) * leaf.sway) * delta;
        leaf.angle += leaf.spin * delta;

        if (leaf.y > height + 30) leaves[i] = newLeaf(false);
        if (leaf.x > width + 60) leaf.x = -50;
        if (leaf.x < -60) leaf.x = width + 50;

        const { size } = leaf;
        context.save();
        context.translate(leaf.x, leaf.y);
        context.rotate(leaf.angle);
        context.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(time * 1.3 + leaf.phase))); // a folha vira no ar
        context.globalAlpha = 0.85;
        context.fillStyle = leaf.color;
        context.beginPath();
        context.moveTo(-size, 0);
        context.quadraticCurveTo(-size * 0.2, -size * 0.85, size, 0);
        context.quadraticCurveTo(-size * 0.2, size * 0.85, -size, 0);
        context.fill();
        context.strokeStyle = "rgba(60, 70, 20, 0.45)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(-size * 1.35, 0);
        context.lineTo(size * 0.7, 0);
        context.stroke();
        context.restore();
    });
}

// ☁️ NUVENS E NEBLINA
function drawClouds(delta) {
    clouds.forEach((cloud) => {
        const cloudWidth = 480 * cloud.scale;
        const direction = wind < 0 ? -1 : 1;

        cloud.x += direction * (cloud.speed + Math.abs(wind) * 0.35) * delta;
        if (cloud.x > width) cloud.x = -cloudWidth;
        if (cloud.x < -cloudWidth) cloud.x = width;

        context.globalAlpha = cloud.alpha;
        context.drawImage(cloudImage, cloud.x, cloud.y - 120 * cloud.scale, cloudWidth, 240 * cloud.scale);
    });
    context.globalAlpha = 1;
}

// 🌧️ CHUVA
function drawRain(delta) {
    const slant = Math.max(Math.min(wind * 0.012, 0.5), -0.5); // vento forte inclina a chuva

    context.strokeStyle = "#bfe2ff";
    context.lineCap = "round";

    drops.forEach((drop, i) => {
        const speed = 1150 * drop.depth;
        const length = 26 * drop.depth;

        drop.y += speed * delta;
        drop.x += speed * slant * delta;

        if (drop.y > height) {
            if (drop.depth > 0.75) splashes.push({ x: drop.x, y: height - random(2, 26), life: 0 });
            drops[i] = { ...newDrop(), y: random(-0.25, 0) * height };
            return;
        }

        context.globalAlpha = 0.18 + (drop.depth - 0.45) * 0.8;
        context.lineWidth = 1.7 * drop.depth;
        context.beginPath();
        context.moveTo(drop.x, drop.y);
        context.lineTo(drop.x - length * slant, drop.y - length);
        context.stroke();
    });

    // Respingos no "chão"
    splashes = splashes.filter((splash) => (splash.life += delta / 0.35) < 1);
    context.lineWidth = 1;
    splashes.forEach((splash) => {
        context.globalAlpha = 0.5 * (1 - splash.life);
        context.beginPath();
        context.ellipse(splash.x, splash.y, 2 + splash.life * 9, 1 + splash.life * 2.6, 0, 0, 6.28);
        context.stroke();
    });
    context.globalAlpha = 1;
}

// ⚡ RELÂMPAGO: um clarão suave e bem espaçado, para não incomodar quem é sensível a luz piscando
function drawLightning(delta) {
    nextLightning -= delta;
    if (nextLightning <= 0) {
        lightning = 1;
        nextLightning = random(7, 15);
    }
    if (lightning <= 0) return;

    lightning -= delta / 0.8;
    context.fillStyle = `rgba(205, 215, 255, ${Math.max(lightning, 0) * 0.22})`;
    context.fillRect(0, 0, width, height);
}

// ❄️ NEVE
function drawSnow(time, delta) {
    context.fillStyle = "#ffffff";
    flakes.forEach((flake) => {
        flake.y += (18 + flake.size * 16) * delta;
        flake.x += (wind * 1.2 + Math.sin(time + flake.phase) * 14) * delta;

        if (flake.y > height + 5) flake.y = -5;
        if (flake.x > width + 5) flake.x = -5;
        if (flake.x < -5) flake.x = width + 5;

        context.globalAlpha = 0.35 + flake.size * 0.16;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.size, 0, 6.28);
        context.fill();
    });
    context.globalAlpha = 1;
}

// 🪟 EFEITO DE VIDRO: nada nítido é desenhado atrás dos cards, para não atrapalhar a leitura.
// Com o céu em movimento, isso substitui o backdrop-filter, que refaria o desfoque de cada card a cada quadro
function findGlassCards() {
    // No computador o tempo de agora fica sem caixa, direto sobre o céu
    const current = desktop.matches ? ".current-weather--smart-summary" : ".current-weather__container";
    glassCards = document.querySelectorAll(
        `.weather__header, .forecast__card, .golden-hour__card, .detail-card, ${current}`
    );
}

function skipGlassCards() {
    const ratio = width / canvas.clientWidth; // a barra de rolagem deixa o canvas um pouco mais estreito que a janela

    context.beginPath();
    context.rect(0, 0, width, height);
    glassCards.forEach((card) => {
        const { left, top, width: cardWidth, height: cardHeight } = card.getBoundingClientRect();
        if (top < height && top + cardHeight > 0) context.rect(left * ratio, top, cardWidth * ratio, cardHeight);
    });
    context.clip("evenodd"); // só pinta a tela menos os retângulos dos cards
}

function draw(time, delta, isMoving) {
    context.clearRect(0, 0, width, height);

    // O que é suave passa por trás dos cards
    if (scene.rays) drawRays(time);
    if (clouds.length) drawClouds(delta);
    if (scene.lightning) drawLightning(delta);

    // O que é nítido desvia deles
    context.save();
    if (isMoving) skipGlassCards();
    if (scene.stars) drawStars(time, delta);
    if (scene.rain) drawRain(delta);
    if (scene.snow) drawSnow(time, delta);
    if (scene.leaves) drawLeaves(time, delta);
    context.restore();
}

// ▶️ LIGA A ANIMAÇÃO, OU DESENHA UMA VEZ SÓ QUANDO O MOVIMENTO ESTÁ DESLIGADO
function play() {
    cancelAnimationFrame(frame);

    const isMoving = !reducedMotion.matches && !weatherApp.classList.contains("weather--no-motion");
    weatherApp.classList.toggle("weather--sky-moving", isMoving); // o CSS desliga o desfoque dos cards

    if (!isMoving) {
        draw(1, 0, false);
        return;
    }

    lastTime = performance.now();
    const step = (now) => {
        frame = requestAnimationFrame(step);
        if (now - lastTime < MIN_FRAME_TIME) return;

        // Limita o salto quando a aba volta do segundo plano
        const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
        lastTime = now;
        draw(now / 1000, delta, true);
    };
    frame = requestAnimationFrame(step);
}

function resize() {
    const oldWidth = width;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5); // nítido sem pesar

    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    findGlassCards();

    // No celular a altura muda ao rolar (barra do navegador): aí não recria nada
    if (width !== oldWidth) createElements();
    play();
}

function changeScene(newScene) {
    scene = newScene;
    weatherApp.dataset.sky = scene.name; // o CSS troca as cores do céu
    createElements();
    play();
    canvas.classList.remove("sky-scene--hidden");
}

// Direção da API é de onde o vento vem; aqui interessa para onde ele empurra
export function updateSky({ code, isDay, windSpeed = 6, windDirection = 270 }) {
    if (testScene) [code, isDay] = testScene;

    wind = -Math.sin((windDirection * Math.PI) / 180) * windSpeed;

    const key = `${code}|${Boolean(isDay)}`;
    if (key === sceneKey) {
        play(); // as animações podem ter sido ligadas ou desligadas
        return;
    }

    const isFirst = sceneKey === "";
    sceneKey = key;
    const next = getScene(code, Boolean(isDay));

    clearTimeout(fadeTimer);
    if (isFirst) {
        changeScene(next);
        return;
    }

    // Some com o cenário antigo antes de mostrar o novo
    canvas.classList.add("sky-scene--hidden");
    fadeTimer = setTimeout(() => changeScene(next), 400);
}

drawCloudImage();
resize();
window.addEventListener("resize", resize);
reducedMotion.addEventListener("change", play);
