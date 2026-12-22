// Prehevil manzarasının bakış açısı. Metin ve bağlantılar yerinde kalır.
const tanitim = document.querySelector(".tanitim");
const sahne = document.querySelector(".portre-sahnesi");
let baslangic;
let suruklendi = false;
let kare;

// Kutunun ortası 0, iki ucu -1 ve 1.
function yon(konum, uzunluk) {
    return Math.max(-1, Math.min(1, konum * 2 / uzunluk - 1));
}

function bak(x, y) {
    tanitim.style.setProperty("--x", x.toFixed(3));
    tanitim.style.setProperty("--y", y.toFixed(3));
}

function bakisiIzle(olay) {
    const dokunma = olay.pointerType !== "mouse";
    if (dokunma && !sahne.contains(olay.target)) return;
    if (baslangic && Math.hypot(olay.clientX - baslangic.x, olay.clientY - baslangic.y) > 9) {
        suruklendi = true;
    }
    cancelAnimationFrame(kare);
    kare = requestAnimationFrame(() => {
        const alan = sahne.getBoundingClientRect();
        const x = yon(olay.clientX - alan.left, alan.width);
        const y = yon(olay.clientY - alan.top, alan.height);
        bak(x, y);
    });
}

function ortala() {
    cancelAnimationFrame(kare);
    baslangic = null;
    bak(0, 0);
}

tanitim.addEventListener("pointermove", bakisiIzle);
tanitim.addEventListener("pointerleave", ortala);
tanitim.addEventListener("pointercancel", ortala);
window.addEventListener("blur", ortala);
window.addEventListener("resize", ortala);

// Sürükleme ile kısa dokunuşu ayır. Dikey kaydırmayı tarayıcı yönetir.
sahne.addEventListener("pointerdown", olay => {
    suruklendi = false;
    baslangic = {x:olay.clientX, y:olay.clientY};
    bakisiIzle(olay);
});
sahne.addEventListener("pointerup", olay => {
    baslangic = null;
    if (olay.pointerType !== "mouse") ortala();
});
sahne.addEventListener("click", olay => {
    if (olay.detail && suruklendi) return;
    tanitim.classList.remove("ilk-bakis");
    tanitim.classList.add("tutuluyor");
});

// Çemberi yalnızca perde açılınca ve portreye basınca hareket ettir.
window.addEventListener("message", olay => {
    if (olay.source === parent && olay.data === "perde-acildi" &&
        !tanitim.classList.contains("tutuluyor")) tanitim.classList.add("ilk-bakis");
});
tanitim.addEventListener("animationend", olay => {
    if (olay.animationName === "yerles") tanitim.classList.remove("ilk-bakis");
    if (olay.animationName === "tur") tanitim.classList.remove("tutuluyor");
});
