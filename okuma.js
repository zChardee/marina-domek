function icerigeGit() {
    aktif.focus({preventScroll:true});
    aktif.contentWindow.postMessage("basliga-git", "*");
}
document.querySelector(".atlama").onclick = olay => {
    olay.preventDefault();
    aktif.contentWindow.postMessage("basa-don", "*");
    icerigeGit();
};

const alan = document.querySelector(".okuma-alani");
let aktif = alan.querySelector("iframe");
let gosterilen = "giris.html";
let gecisSuruyor = false;
let acilanSayfa;
let siradaki;
// Her geçmiş kaydının kendi okuma konumu var.
const konumlar = new Map();
const gorunumler = new Map();
let kayit = 0;
let siraNo = 0;
history.replaceState({ kayit: 0 }, "");

function menuyuGuncelle(hedef) {
    const sayfa = hedef.split(".")[0];
    let bolum = sayfa;
    if (["cocukluk", "vatikan", "prehevil"].includes(sayfa)) bolum = "biyografi";
    if (["okultizm", "simya", "kan-buyusu"].includes(sayfa)) bolum = "secim";
    if (sayfa.startsWith("plan-") || ["bodrum", "sinif", "portre-alani"].includes(sayfa)) bolum = "yetimhane";
    for (const link of document.querySelectorAll(".menu-govde a")) {
        if (link.getAttribute("href") === bolum + ".html") link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    }
    aktif.contentWindow.postMessage("basligi-bildir", "*");
    yaziGonder(aktif);

}
window.addEventListener("message", olay => {
    // Sahne eskisini gizleyince kaydırma konumu sıfır olarak bildirilebilir.
    if (olay.source !== aktif.contentWindow || aktif.hidden) return;
    if (Number.isFinite(olay.data?.konum)) konumlar.set(kayit, olay.data.konum);
    if (olay.data?.gorunum) gorunumler.set(kayit, olay.data.gorunum);
    if (typeof olay.data?.baslik === "string") {
        document.title = olay.data.baslik;
        aktif.title = olay.data.baslik;
        if (!gecisSuruyor) bolumuBildir(gosterilen, olay.data.baslik);
    }
});

// Adres çubuğundan yalnızca sitede bulunan bölümler açılabilir.
const bolumAdlari = [
    "giris", "biyografi", "cocukluk", "vatikan", "prehevil", "iki-bakis",
    "secim", "simya", "kan-buyusu", "okultizm", "isaretler", "yetimhane",
    "plan-77", "plan-87", "plan-88", "plan-90", "plan-108", "plan-164",
    "sinif", "bodrum", "portre-alani"
];
function gecerliSayfa(hedef) {
    if (typeof hedef !== "string") return false;
    const eslesme = hedef.match(/^([a-z0-9-]+)\.html(?:#[\w-]+)?$/);
    return eslesme && bolumAdlari.includes(eslesme[1]);
}
function gorunumuGeriYukle(cerceve, numara) {
    if (numara == null) return;
    cerceve.contentWindow.postMessage({
        gorunumuYukle: gorunumler.get(numara),
        geriDon: konumlar.get(numara)
    }, "*");
}

async function sayfayiAc(hedef, kaydet, odakla, eskiKayit, kaynak = null) {
    if (!gecerliSayfa(hedef)) return;
    if (gecisSuruyor) {
        // Kısa geçişte son seçimi sakla. Özel sahneleri bölme.
        if (kaydet && (acilanSayfa?.startsWith("isaretler.html") || gecisler[acilanSayfa] || siradaki?.[1] === false)) return;
        if (kaydet && hedef === acilanSayfa) {
            siradaki = null;
            return;
        }
        siradaki = [hedef, kaydet, odakla, eskiKayit, kaynak];
        return;
    }
    // Aynı defterde bir işareti seçince kitabı tekrar yükleme.
    const defter = hedef.split("#")[0] === "isaretler.html";
    if (defter && hedef.includes("#") && gosterilen.startsWith("isaretler.html") && kaynak && kaydet) {
        gecisSuruyor = true;
        ayarAc.disabled = true;
        acilanSayfa = hedef;
        aktif.inert = true;
        await bolumGecisi(muhurSahnesi(hedef), kaynak);
        aktif.inert = false;
        ayarAc.disabled = false;
        gecisSuruyor = false;
        if (siradaki) {
            const istek = siradaki;
            siradaki = null;
            return sayfayiAc(...istek);
        }
        gosterilen = hedef;
        history.replaceState({kayit}, "", "#/" + hedef);
        aktif.contentWindow.postMessage({isareteGit:hedef.split("#")[1]}, "*");
        return;
    }
    if (hedef === gosterilen) {
        if (kaydet) { aktif.contentWindow.postMessage("basa-don", "*"); icerigeGit(); }
        else if (eskiKayit != null && eskiKayit !== kayit) {
            kayit = eskiKayit;
            gorunumuGeriYukle(aktif, kayit);
        }
        return;
    }
    if (panel.open) panel.close();
    gecisSuruyor = true;
    ayarAc.disabled = true;
    acilanSayfa = hedef;
    const eski = aktif;
    alan.setAttribute("aria-busy", "true");
    const yeni = document.createElement("iframe");
    yeni.title = eski.title;
    yeni.inert = true;
    yeni.className = "gelen-sayfa";
    const yuklendi = new Promise(tamam => yeni.addEventListener("load", tamam, { once: true }));
    yeni.src = hedef;
    alan.append(yeni);
    // Kartın içindeki çizim sürerken hedef sayfa arka planda yüklenir.
    const bolum = defter && kaynak && kaydet ? muhurSahnesi(hedef) : gecisler[hedef];
    if (bolum && kaynak && kaydet) {
        eski.inert = true;
        await bolumGecisi(bolum, kaynak);
    }
    await yuklendi;
    yaziGonder(yeni);
    gorunumuGeriYukle(yeni, eskiKayit);

    if (yeni.animate) {
        const sure = { duration: 460, easing: "cubic-bezier(.3,0,.24,1)", fill: "forwards" };
        const cikis = eski.animate([
            { opacity: 1 },
            { opacity: 0, transform: "translateY(-8px)" }
        ], sure);
        const giris = yeni.animate([
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" }
        ], sure);
        await Promise.allSettled([cikis.finished, giris.finished]);
        giris.cancel();
    }
    yeni.classList.remove("gelen-sayfa");
    eski.remove();
    aktif = yeni;
    aktif.name = "sayfa";
    aktif.inert = false;
    gosterilen = hedef;
    kayit = eskiKayit ?? ++siraNo;
    if (kaydet && !siradaki) history.pushState({ kayit }, "", "#/" + hedef);
    menuyuGuncelle(hedef);
    alan.removeAttribute("aria-busy");
    if ((odakla || kaydet) && !alan.inert && !siradaki) icerigeGit();
    gecisSuruyor = false;
    ayarAc.disabled = false;
    if (siradaki) {
        const istek = siradaki;
        siradaki = null;
        sayfayiAc(...istek);
    }
}

document.addEventListener("click", function (olay) {
    const link = olay.target.closest('a[target="sayfa"]');
    if (!link || olay.button !== 0 || olay.ctrlKey || olay.metaKey || olay.shiftKey || olay.altKey) return;
    olay.preventDefault();
    sayfayiAc(link.getAttribute("href"), true, false, null, link.hasAttribute("aria-current") ? null : link);
});

window.addEventListener("message", function (olay) {
    if (olay.source === aktif.contentWindow && olay.data && gecerliSayfa(olay.data.sayfa)) {
        sayfayiAc(olay.data.sayfa, true, true, null, olay.data.dugmeYeri);
    }
});

function adrestekiSayfayiAc() {
    const hedef = location.hash.slice(2);
    if (location.hash && (!location.hash.startsWith("#/") || !gecerliSayfa(hedef))) {
        history.replaceState({kayit: ++siraNo}, "", location.href.split("#")[0]);
    }
    sayfayiAc(location.hash ? hedef : "giris.html", false, false, history.state?.kayit);
}
window.addEventListener("popstate", adrestekiSayfayiAc);
aktif.addEventListener("load", () => menuyuGuncelle(gosterilen), {once:true});
menuyuGuncelle(gosterilen);
adrestekiSayfayiAc();
