// Ayarlar ana pencerede kalır. Bölüm değişse bile müzik kesilmez.
const panel = document.getElementById("ayarlar");
const ayarAc = document.getElementById("ayar-ac");
const tema = document.getElementById("tema");
const ipuclari = document.getElementById("ipuclari");
const boylar = panel.querySelectorAll("[data-boy]");
const bildirim = document.getElementById("ayar-bildirim");

// Tarayıcı kayda izin vermese de tercihler bu oturumda çalışır.
function oku(anahtar, ilk) {
    try { return localStorage.getItem(anahtar) ?? ilk; }
    catch { return ilk; }
}
function kaydet(anahtar, deger) {
    try { localStorage.setItem(anahtar, deger); }
    catch { bildirim.textContent = "Tercihler yalnızca bu oturumda geçerli."; }
}

let buyukYazi = oku("marina-yazi", "normal") === "buyuk";
let karanlik = oku("marina-kontrast", "hayir") === "evet";
ipuclari.checked = oku("marina-ipuclari", "evet") === "evet";

function yaziGonder(cerceve) {
    cerceve.contentWindow.postMessage({
        buyukYazi,
        kontrast: karanlik,
        ipuclari: ipuclari.checked
    }, "*");
}
function gorunumuUygula() {
    document.body.classList.toggle("buyuk", buyukYazi);
    document.body.classList.toggle("kontrast", karanlik);
    tema.setAttribute("aria-pressed", String(karanlik));
    tema.dataset.ipucu = karanlik ? "Karanlık modu kapatır" : "Karanlık modu açar";
    document.body.classList.toggle("ipucusuz", !ipuclari.checked);
    for (const tus of boylar) {
        const secili = tus.dataset.boy === (buyukYazi ? "buyuk" : "normal");
        tus.setAttribute("aria-pressed", String(secili));
    }
    for (const sayfa of document.querySelectorAll("iframe")) yaziGonder(sayfa);
}
function gorunumuKaydet() {
    kaydet("marina-yazi", buyukYazi ? "buyuk" : "normal");
    kaydet("marina-kontrast", karanlik ? "evet" : "hayir");
    kaydet("marina-ipuclari", ipuclari.checked ? "evet" : "hayir");
    gorunumuUygula();
}
for (const tus of boylar) {
    tus.onclick = () => {
        buyukYazi = tus.dataset.boy === "buyuk";
        gorunumuKaydet();
    };
}
tema.onclick = () => {
    karanlik = !karanlik;
    gorunumuKaydet();
};
ipuclari.onchange = gorunumuKaydet;
gorunumuUygula();
window.addEventListener("load", gorunumuUygula);

ayarAc.onclick = () => {
    if (gecisSuruyor) return;
    bildirim.textContent = "";
    panel.showModal();
    panel.scrollTop = 0;
};
document.getElementById("ayar-kapat").onclick = () => panel.close();
document.getElementById("tamam").onclick = () => panel.close();
panel.addEventListener("click", olay => {
    if (olay.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (olay.clientX < r.left || olay.clientX > r.right ||
        olay.clientY < r.top || olay.clientY > r.bottom) panel.close();
});
panel.addEventListener("close", () => {
    ipucunuKapat();
    ayarAc.focus({preventScroll:true});
});
document.getElementById("sifirla").onclick = () => {
    bildirim.textContent = "Varsayılan ayarlar geri yüklendi.";
    buyukYazi = false;
    karanlik = false;
    ipuclari.checked = true;
    gorunumuKaydet();
    sesVarsayilanlari();
};
