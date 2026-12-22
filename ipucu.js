// Tek bir açıklama kutusu, sayfadaki bütün düğmeler için kullanılır.
const ipucu = document.createElement("div");
ipucu.id = "dugme-ipucu";
ipucu.setAttribute("role", "tooltip");
ipucu.hidden = true;
document.body.append(ipucu);
let ipucuSahibi;

function ipucunuKapat() {
    if (ipucuSahibi) ipucuSahibi.removeAttribute("aria-describedby");
    ipucuSahibi = null;
    ipucu.hidden = true;
}

function ipucunuGoster(olay) {
    if (document.body.classList.contains("ipucusuz")) return ipucunuKapat();
    if (olay.pointerType === "touch") return;
    if (olay.type === "focusin" && !olay.target.matches(":focus-visible")) return;
    const tus = olay.target.closest("[data-ipucu]");
    if (!tus) return ipucunuKapat();
    if (ipucuSahibi !== tus) ipucunuKapat();
    const katman = tus.closest("dialog") || document.body;
    if (ipucu.parentElement !== katman) katman.append(ipucu);
    ipucuSahibi = tus;
    const acik = tus.control?.checked || tus.closest("details")?.open ||
        tus.getAttribute("aria-expanded") === "true";
    ipucu.textContent = acik && tus.dataset.tersIpucu ? tus.dataset.tersIpucu : tus.dataset.ipucu;
    ipucu.hidden = false;
    tus.setAttribute("aria-describedby", ipucu.id);
    const r = tus.getBoundingClientRect();
    const sol = Math.min(r.left, document.documentElement.clientWidth - ipucu.offsetWidth - 8);
    ipucu.style.left = Math.max(8, sol) + "px";
    ipucu.style.top = (r.bottom + ipucu.offsetHeight + 9 <= window.innerHeight
        ? r.bottom + 5 : Math.max(5, r.top - ipucu.offsetHeight - 5)) + "px";
}

document.addEventListener("pointerover", ipucunuGoster);
document.addEventListener("focusin", ipucunuGoster);
document.addEventListener("pointerout", e => {
    if (ipucuSahibi && !ipucuSahibi.contains(e.relatedTarget)) ipucunuKapat();
});
document.addEventListener("focusout", ipucunuKapat);
document.addEventListener("click", ipucunuKapat);
document.addEventListener("scroll", ipucunuKapat, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") ipucunuKapat(); });
