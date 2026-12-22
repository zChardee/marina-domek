const muzik = document.getElementById("muzik");
const efekt = document.getElementById("efekt");
const sesTuslari = document.querySelectorAll(".ses-tusu");
const sustur = document.getElementById("sessiz");
const muzikSeviye = document.getElementById("muzik-seviye");
const efektSeviye = document.getElementById("efekt-seviye");
const uyari = document.getElementById("ses-uyari");
let sahneAdi = null, saniye = 0;
let izinBekliyor = false, muzikHatasi = false;
let gecisKaresi;
sustur.checked = oku("sessiz", "hayir") === "evet";
for (const cetvel of [muzikSeviye, efektSeviye]) {
    cetvel.value = oku(cetvel.id, cetvel.defaultValue);
}

function tuslariYaz() {
    const kapali = sustur.checked || izinBekliyor;
    for (const tus of sesTuslari) {
        const yazi = kapali ? "Sesi aç" : "Sesi kapat";
        tus.querySelector("span").textContent = yazi;
        tus.setAttribute("aria-label", yazi);
        tus.dataset.ipucu = kapali ? "Sesi açar" : "Sesi kapatır";
        tus.classList.toggle("sessiz", kapali);
    }
    uyari.textContent = muzikHatasi ? "Müzik dosyası oynatılamadı." :
        izinBekliyor && !sustur.checked ? "Sesi başlatmak için sayfaya dokun." : "";
}

// Yeni bir seviye seçilince eski geçişi durdurup o anki sesten devam et.
function muzikGecisi(hedef, sure) {
    cancelAnimationFrame(gecisKaresi);
    const ilk = muzik.volume;
    const basla = performance.now();
    function adim(simdi) {
        const oran = Math.min(1, Math.max(0, (simdi-basla)/sure));
        muzik.volume = ilk + (hedef-ilk)*oran;
        if (oran < 1) gecisKaresi = requestAnimationFrame(adim);
        else if (hedef === 0) muzik.pause();
    }
    gecisKaresi = requestAnimationFrame(adim);
}
function muzigiAyarla() {
    const hedef = sustur.checked ? 0 : muzikSeviye.valueAsNumber/100;
    if (!hedef || document.hidden) {
        if (document.hidden) {
            cancelAnimationFrame(gecisKaresi);
            muzik.pause();
            muzik.volume = 0;
        } else muzikGecisi(0, 240);
        return;
    }
    if (!muzik.paused) return muzikGecisi(hedef, 110);
    cancelAnimationFrame(gecisKaresi);
    muzik.volume = 0;
    muzik.play().then(() => {
        izinBekliyor = false;
        muzikHatasi = false;
        tuslariYaz();
        if (!sustur.checked && !document.hidden) muzikGecisi(muzikSeviye.valueAsNumber/100, 1450);
    }).catch(hata => {
        if (hata.name === "AbortError") return;
        izinBekliyor = hata.name === "NotAllowedError";
        muzikHatasi = !izinBekliyor;
        tuslariYaz();
    });
}

// Her sahne kendi küçük kaydını kullanır. Sesi kapalıyken dosya indirmeyiz.
function sesiBaslat() {
    if (sustur.checked || izinBekliyor || !efekt.volume || !sahneAdi || document.hidden) return;
    const dosya = "ses/" + sahneAdi + ".m4a";
    if (efekt.getAttribute("src") !== dosya) efekt.src = dosya;
    efekt.currentTime = saniye;
    efekt.play().then(() => {
        izinBekliyor = false;
        tuslariYaz();
    }).catch(hata => {
        if (hata.name === "NotAllowedError") {
            izinBekliyor = true;
            tuslariYaz();
        }
    });
}
function sesKaresi(ad, t) {
    saniye = t;
    if (sahneAdi !== ad) {
        sahneAdi = ad;
        sesiBaslat();
    } else if (!efekt.paused && efekt.readyState >= 3 && Math.abs(efekt.currentTime - t) > .16) {
        efekt.currentTime = t;
    }
}
function sesiBitir() {
    efekt.pause();
    sahneAdi = null;
    saniye = 0;
}

function sesiUygula() {
    for (const cetvel of [muzikSeviye, efektSeviye]) {
        cetvel.nextElementSibling.value = "%" + cetvel.value;
        cetvel.style.setProperty("--doluluk", cetvel.value + "%");
        cetvel.setAttribute("aria-valuetext", "Yüzde " + cetvel.value);
    }
    efekt.volume = efektSeviye.valueAsNumber / 100;
    if (sustur.checked || !efekt.volume) efekt.pause();
    else if (efekt.paused) sesiBaslat();
    muzigiAyarla();
    tuslariYaz();
}
function sesiKaydet() {
    izinBekliyor = false;
    kaydet("sessiz", sustur.checked ? "evet" : "hayir");
    kaydet(muzikSeviye.id, muzikSeviye.value);
    kaydet(efektSeviye.id, efektSeviye.value);
    sesiUygula();
}
function sesVarsayilanlari() {
    muzikSeviye.value = muzikSeviye.defaultValue;
    efektSeviye.value = efektSeviye.defaultValue;
    sustur.checked = false;
    sesiKaydet();
}
function sessizligiDegistir() {
    if (!sustur.checked && !+muzikSeviye.value && !+efektSeviye.value) return sesVarsayilanlari();
    sesiKaydet();
}
sustur.onchange = sessizligiDegistir;
for (const cetvel of [muzikSeviye, efektSeviye]) {
    cetvel.oninput = () => {
        sustur.checked = !+muzikSeviye.value && !+efektSeviye.value;
        sesiKaydet();
    };
}
for (const tus of sesTuslari) {
    tus.onclick = () => {
        sustur.checked = !(sustur.checked || izinBekliyor);
        sessizligiDegistir();
    };
}

// Otomatik çalma engellenirse ilk kullanıcı etkileşiminde yeniden dene.
function sesIzni(olay) {
    if (!izinBekliyor || sustur.checked || olay.target?.closest?.(".ses-tusu")) return;
    izinBekliyor = false;
    sesiUygula();
}
window.addEventListener("click", sesIzni, true);
window.addEventListener("keydown", sesIzni, true);
window.addEventListener("message", olay => {
    if (olay.data === "ses-izni" && olay.source === aktif.contentWindow) sesIzni(olay);
});
document.addEventListener("visibilitychange", muzigiAyarla);
window.addEventListener("pagehide", () => { efekt.pause(); muzik.pause(); });
window.addEventListener("pageshow", olay => { if (olay.persisted) sesiUygula(); });
sesiUygula();


// Aynı saat hem çizimi hem de ona eşlik eden sesi yönetir.
function sahneyiOynat(sure, ses, ciz) {
    return new Promise((bitir, hata) => {
        let onceki, t = 0, kare;
        function sekmeDegisti() {
            onceki = undefined;
            cancelAnimationFrame(kare);
            if (document.hidden) efekt.pause();
            else {
                if (!izinBekliyor) sesiBaslat();
                kare = requestAnimationFrame(adim);
            }
        }
        function adim(simdi) {
            if (document.hidden) return;
            try {
                if (onceki !== undefined) t += (simdi - onceki) / 1000;
                onceki = simdi;
                sesKaresi(ses, t);
                ciz(t);
                if (t < sure) {
                    kare = requestAnimationFrame(adim);
                    return;
                }
                bitir();
            } catch (sorun) { hata(sorun); }
            document.removeEventListener("visibilitychange", sekmeDegisti);
        }
        document.addEventListener("visibilitychange", sekmeDegisti);
        kare = requestAnimationFrame(adim);
    });
}

// Yeni sayfa görünmeye başladığı anda kısa bir hareketle yerine oturur.
function sayfayiBelirt(cerceve) {
    if (!cerceve.animate) return;
    cerceve.animate([
        { opacity:.58, transform:"translateY(12px)" },
        { opacity:1, transform:"none" }
    ], {duration:720, easing:"cubic-bezier(.22,.7,.2,1)"});
}
