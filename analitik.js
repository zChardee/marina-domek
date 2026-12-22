const OLCUM_KIMLIGI = ""; // Kendi GA4 ölçüm kimliğini tırnakların içine yaz.

// Analytics sadece ana pencerede kurulur. Bölümler ayrı etiket yüklemez.
const olcumHazir = /^G-[A-Z0-9]+$/.test(OLCUM_KIMLIGI)
    && location.protocol === "https:"
    && !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const izinKutusu = document.getElementById("olcum-izni");
const cerezAyari = document.getElementById("olcum-ayari");
const cerezDurumu = document.getElementById("cerez-durumu");
const izinDugmesi = document.getElementById("olcum");
const retDugmesi = document.getElementById("olcum-ret");
const tercihAnahtari = "marina-izin-" + OLCUM_KIMLIGI;
const tercihSuresi = 180 * 24 * 60 * 60 * 1000; // 180 gün, milisaniye cinsinden
let izinVar = false;
let etiketEklendi = false;
let sonBolum;
let sonAdres;
let bitis = 0;
let kontrolSaati;

function gtag() {
    window.dataLayer.push(arguments);
}

// İlk onaydan önce Google'a bağlantı kurulmaz. Reklam izinleri kapalı kalır.
function etiketiEkle() {
    etiketEklendi = true;
    window.dataLayer = window.dataLayer || [];
    gtag("consent", "default", {
        analytics_storage: "denied", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("consent", "update", {analytics_storage: "granted"});
    gtag("config", OLCUM_KIMLIGI, {
        send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false, cookie_domain: "none",
        cookie_prefix: "marina", cookie_update: false,
        cookie_expires: Math.max(1, Math.floor((bitis - Date.now()) / 1000))
    });
    const etiket = document.createElement("script");
    etiket.async = true;
    etiket.src = "https://www.googletagmanager.com/gtag/js?id=" + OLCUM_KIMLIGI;
    document.head.append(etiket);
}

// Aynı bölümden gelen ikinci başlık mesajı yeni bir ziyaret sayılmaz.
function goruntulemeGonder() {
    if (!izinVar || bitis <= Date.now() || !sonBolum || sonBolum.page_location === sonAdres) return;
    gtag("event", "page_view", {
        ...sonBolum, page_referrer: sonAdres || "", send_to: OLCUM_KIMLIGI
    });
    sonAdres = sonBolum.page_location;
}

function bolumuBildir(dosya, baslik) {
    if (!olcumHazir) return;
    sonBolum = {
        page_location: new URL(dosya.split("#")[0], location.href).href,
        page_title: baslik
    };
    goruntulemeGonder();
}

function olcumuDurdur(eskiIzin) {
    window["ga-disable-" + OLCUM_KIMLIGI] = true;
    if (etiketEklendi) gtag("consent", "update", {analytics_storage: "denied"});
    sonAdres = undefined;
    if (!eskiIzin) return;
    // Yalnızca bu sitenin ölçüm çerezlerini kaldır. Ses ve görünüm korunur.
    for (const ad of ["marina_ga", "marina_ga_" + OLCUM_KIMLIGI.slice(2)]) {
        try { document.cookie = ad + "=; Max-Age=0; Path=/; Secure"; }
        catch { /* Tarayıcı çerezleri engelliyor olabilir. */ }
    }
}

// Açık kalan sekmede de süre dolunca ölçümü kapat.
function sureyiKontrolEt() {
    clearTimeout(kontrolSaati);
    if (!bitis) return;
    const kalan = bitis - Date.now();
    if (kalan <= 0) tercihiUygula("", 0);
    else kontrolSaati = setTimeout(sureyiKontrolEt, Math.min(kalan, 86400000));
}

function tercihiUygula(karar, tarih, eskiIzin = izinVar) {
    bitis = tarih;
    izinVar = karar === "evet";
    izinKutusu.hidden = karar !== "";
    retDugmesi.hidden = karar !== "";
    izinDugmesi.textContent = izinVar ? "İzni geri al" : "Kabul et";
    izinDugmesi.dataset.ipucu = izinVar ? "Ölçümü durdurur" : "Analitik çerezlere izin verir";
    cerezDurumu.textContent = izinVar ? "Analitik çerezlere izin verdin." :
        karar === "hayir" ? "Analitik çerezleri reddettin." : "Sen izin verene kadar ölçüm kapalı.";

    if (izinVar) {
        window["ga-disable-" + OLCUM_KIMLIGI] = false;
        if (etiketEklendi) gtag("consent", "update", {analytics_storage: "granted"});
        else etiketiEkle();
        goruntulemeGonder();
    } else {
        olcumuDurdur(eskiIzin);
    }
    sureyiKontrolEt();
}

function tercihiOku() {
    const [karar, tarih] = oku(tercihAnahtari, "").split("|");
    const kalan = Number(tarih) - Date.now();
    if ((karar === "evet" || karar === "hayir") && kalan > 0 && kalan <= tercihSuresi) {
        tercihiUygula(karar, Number(tarih));
    } else {
        tercihiUygula("", 0, izinVar || karar === "evet");
    }
}

function tercihYap(izin) {
    const karar = izin ? "evet" : "hayir";
    const tarih = Date.now() + tercihSuresi;
    kaydet(tercihAnahtari, karar + "|" + tarih);
    tercihiUygula(karar, tarih);
    if (panel.open) cerezAyari.querySelector("summary").focus();
    else ayarAc.focus({preventScroll:true});
}

if (olcumHazir) {
    document.getElementById("cerez-yonetimi").hidden = false;
    document.getElementById("kabul").onclick = () => tercihYap(true);
    document.getElementById("ret").onclick = retDugmesi.onclick = () => tercihYap(false);
    // Kutuyu kapatmak izin vermez ve kalıcı bir karar kaydetmez.
    document.getElementById("cerez-kapat").onclick = () => {
        izinKutusu.hidden = true;
        ayarAc.focus({preventScroll:true});
    };
    izinDugmesi.onclick = () => tercihYap(!izinVar);
    document.getElementById("tercihler").onclick = () => {
        ayarAc.click();
        cerezAyari.open = true;
        cerezAyari.querySelector("summary").focus({preventScroll:true});
        cerezAyari.scrollIntoView({block:"start"});
    };
    // Aynı sitedeki diğer sekmelerde yapılan seçimi de uygula.
    window.addEventListener("storage", olay => {
        if (olay.key === tercihAnahtari || olay.key === null) tercihiOku();
    });
    window.addEventListener("pageshow", olay => { if (olay.persisted) tercihiOku(); });
    document.addEventListener("visibilitychange", sureyiKontrolEt);
    tercihiOku();
}
