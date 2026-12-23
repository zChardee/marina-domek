// Menüden gelen klavye odağını açılan bölümün başlığına taşı.
window.addEventListener("message", olay => {
    if (olay.source !== parent) return;
    if (typeof olay.data?.buyukYazi === "boolean") {
        document.body.classList.toggle("buyuk", olay.data.buyukYazi);
        document.body.classList.toggle("kontrast", olay.data.kontrast);
        document.body.classList.toggle("ipucusuz", !olay.data.ipuclari);
        konumuGuncelle();
    }
    if (olay.data === "basliga-git") {
        const hedef = document.querySelector(":target h2") || document.querySelector("h1");
        hedef.tabIndex = -1;
        hedef.focus({preventScroll:true});
    }
});

// Sayfa içindeki bağlantılar, klavye ile de başlıktan devam eder.
document.addEventListener("click", olay => {
    const link = olay.target.closest('a[href^="#"]');
    if (!link || olay.ctrlKey || olay.shiftKey || olay.metaKey || olay.altKey) return;
    const hedef = document.getElementById(link.hash.slice(1));
    if (!hedef) return;
    olay.preventDefault();
    if (link.closest(".isaret-secimi") && window !== parent) {
        link.scrollIntoView({block:"nearest", behavior:"instant"});
        parent.postMessage({sayfa:"isaretler.html" + link.hash, dugmeYeri:link.getBoundingClientRect().toJSON()}, "*");
        return;
    }
    hedef.tabIndex = -1;
    hedef.focus({preventScroll:true});
    hedef.scrollIntoView({block:"start"});
});

// Çerçeve içindeki bağlantılar, geçişi yöneten ana sayfaya hedefi bildirir.
document.addEventListener("click", function (olay) {
    const baglanti = olay.target.closest("a[href]");
    if (window === parent || !baglanti || baglanti.target || olay.defaultPrevented ||
        olay.button !== 0 || olay.ctrlKey || olay.metaKey || olay.shiftKey || olay.altKey) return;

    const hedef = baglanti.getAttribute("href");
    if (/^[\w-]+\.html(?:#.*)?$/.test(hedef)) {
        olay.preventDefault();
        const mesaj = { sayfa: hedef };
        if (baglanti.hasAttribute("data-sahne")) {
            // Kartın altı ekranın dışında kalmışsa önce görünür alana getir.
            const yer = baglanti.getBoundingClientRect();
            if ((yer.top < 0 || yer.bottom > innerHeight) && yer.height < innerHeight) {
                baglanti.scrollIntoView({block:"nearest", behavior:"instant"});
            }
            mesaj.dugmeYeri = baglanti.getBoundingClientRect().toJSON();
            // Telefon dönerse çizimi yeniden bağlantıya hizala.
            const bildir = () => parent.postMessage({
                dugmeYeri: baglanti.getBoundingClientRect().toJSON()
            }, "*");
            window.addEventListener("resize", bildir);
            window.addEventListener("scroll", bildir, {passive:true});
        }
        parent.postMessage(mesaj, "*");
    }
});

window.addEventListener("message", function (olay) {
    if (olay.source === parent && olay.data === "basa-don") window.scrollTo(0, 0);
});

// Bir bölüm ilk kez ekrana girdiğinde belirir. İçeriği önceden gizlemeyiz.
if ("IntersectionObserver" in window) {
    const izleyici = new IntersectionObserver(function (kayitlar) {
        for (const kayit of kayitlar) {
            if (!kayit.isIntersecting) continue;
            kayit.target.classList.add("gorundu");
            izleyici.unobserve(kayit.target);
        }
    });
    const bolumler = document.querySelectorAll(
        "main > section, .hikaye > h2, .hikaye > p, .bolumler > a, .dersler, .atlas-listesi, .plan-kaydir, .son-fotograf"
    );
    for (const bolum of bolumler) izleyici.observe(bolum);
}

// Ana sayfadaki bağlantı, açılışı bulunduğun sayfadan ayrılmadan açar.
const izle = document.getElementById("acilisi-izle");
if (izle && window !== parent) {
    izle.addEventListener("click", function (olay) {
        if (olay.ctrlKey || olay.shiftKey || olay.metaKey || olay.altKey) return;
        olay.preventDefault();
        parent.postMessage("acilisi-izle", "*");
    });
}

// Uzun sayfalarda okunan kısmı üstteki ince çizgi gösterir.
const cizgi = document.createElement("div");
cizgi.className = "okuma-cizgisi";
document.body.append(cizgi);
let sonKonum = -1;
function konumuGuncelle() {
    const uzunluk = document.documentElement.scrollHeight - innerHeight;
    const oran = uzunluk > 0 ? Math.min(1, scrollY / uzunluk) : 0;
    cizgi.style.transform = "scaleX(" + oran + ")";
    if (window !== parent && sonKonum !== scrollY) {
        sonKonum = scrollY;
        parent.postMessage({ konum: sonKonum }, "*");
    }
}
window.addEventListener("scroll", konumuGuncelle, { passive: true });
window.addEventListener("resize", konumuGuncelle);
window.addEventListener("load", konumuGuncelle);
// Her geçmiş kaydı kendi açılan başlıklarını ve harita konumunu saklar.
const basliklar = [...document.querySelectorAll("details")];
const plan = document.querySelector(".plan-kaydir");
const buyutme = document.querySelector(".harita-buyut");
function etiketiYaz() {
    const etiket = document.querySelector('label[for="buyut"] span');
    if (etiket) etiket.textContent = buyutme.checked ? "Haritayı sığdır" : "Haritayı yakınlaştır";
}
function gorunumuBildir() {
    if (parent === window) return;
    parent.postMessage({gorunum:{
        acik: basliklar.map(baslik => baslik.open),
        buyuk: buyutme?.checked,
        sol: plan?.scrollLeft,
        ust: plan?.scrollTop
    }}, "*");
}
for (const baslik of basliklar) baslik.addEventListener("toggle", gorunumuBildir);
if (plan && buyutme) {
    plan.addEventListener("scroll", gorunumuBildir, {passive:true});
    buyutme.addEventListener("change", () => {
        etiketiYaz();
        if (buyutme.checked) {
            plan.scrollLeft = (plan.scrollWidth - plan.clientWidth)/2;
            plan.scrollTop = (plan.scrollHeight - plan.clientHeight)/2;
        }
        gorunumuBildir();
    });
    const noktalar = plan.querySelectorAll(".plan-isareti");
    const duraklar = document.querySelectorAll(".kat-plani ol li");
    noktalar.forEach((nokta,i) => {
        const durak = duraklar[i];
        if (!durak) return;
        for (const eleman of [nokta, durak]) {
            for (const olay of ["pointerenter","pointerleave","focusin","focusout"]) {
                eleman.addEventListener(olay, () => {
                    const acik = olay === "pointerenter" || olay === "focusin";
                    nokta.classList.toggle("vurgulu",acik);
                    durak.classList.toggle("vurgulu",acik);
                });
            }
        }
    });
}

// Bir portreye basınca o kişinin üç anısını birlikte aç veya kapat.
const kisiler = document.querySelectorAll(".anilar button");
kisiler.forEach((tus,i) => {
    const anilar = [...document.querySelectorAll(".anilar ~ section details")].filter((_,sira)=>sira%2===i);
    function tusuGuncelle() {
        const hepsi = anilar.every(ani=>ani.open);
        tus.setAttribute("aria-expanded",String(hepsi));
        tus.querySelector("small").textContent = hepsi ? "Anlatımları kapat" : "Anlatımları aç";
    }
    tus.onclick = () => {
        const ac = !anilar.every(ani=>ani.open);
        for (const ani of anilar) ani.open = ac;
        tusuGuncelle();
    };
    for (const ani of anilar) ani.addEventListener("toggle",tusuGuncelle);
});
window.addEventListener("message", olay => {
    if (olay.source !== parent) return;
    if (olay.data?.isareteGit) {
        const secim = document.getElementById(olay.data.isareteGit);
        if (secim) {
            secim.tabIndex = -1;
            secim.focus({preventScroll:true});
            secim.scrollIntoView({block:"start",behavior:"smooth"});
        }
    }
    const durum = olay.data?.gorunumuYukle;
    if (durum) {
        basliklar.forEach((baslik,i) => baslik.open = durum.acik[i]);
        if (plan && buyutme) {
            buyutme.checked = durum.buyuk;
            etiketiYaz();
            plan.scrollTo(durum.sol,durum.ust);
        }
    }
    if (Number.isFinite(olay.data?.geriDon)) {
        window.scrollTo({ top: olay.data.geriDon, behavior: "instant" });
    }
    if (olay.data === "basligi-bildir") parent.postMessage({ baslik: document.title }, "*");
});
if ("ResizeObserver" in window) new ResizeObserver(konumuGuncelle).observe(document.body);

// Kitapları ve sahne resimlerini sayfadan ayrılmadan incele.
const resimler = [...document.querySelectorAll('figure img[src*="book_"], .ders-giris img[src*="book_"], figure img[src$=".jpg"], figure img[data-src$=".jpg"], .son-fotograf img')];
if (resimler.length && window.HTMLDialogElement) {
    const kutu = document.createElement("dialog");
    kutu.className = "inceleme";
    kutu.setAttribute("aria-label","Görseli incele");
    kutu.innerHTML = `
        <div class="inceleme-ust">
            <span aria-live="polite"></span>
            <button type="button" data-ipucu="Görseli kapatır">Kapat ×</button>
        </div>
        <div class="buyuk-resim" role="region" aria-label="Görsel alanı" tabindex="0"><img alt=""></div>
        <div class="inceleme-alt">
            <button data-ipucu="Önceki görseli açar">← Önceki</button>
            <button data-ipucu="Görseli yakınlaştırır">Yakınlaştır</button>
            <button data-ipucu="Sonraki görseli açar">Sonraki →</button>
        </div>`;
    document.body.append(kutu);
    const foto = kutu.querySelector("img");
    const [kapat, onceki, buyut, sonraki] = kutu.querySelectorAll("button");
    let sira = 0;
    function boyut(yakin, x = .5, y = .5) {
        foto.classList.toggle("yakin", yakin);
        buyut.textContent = yakin ? "Sığdır" : "Yakınlaştır";
        buyut.dataset.ipucu = yakin ? "Görseli sığdırır" : "Görseli yakınlaştırır";
        const alan = foto.parentElement;
        function konumlandir() {
            alan.scrollTo(yakin ? foto.width * x - alan.clientWidth / 2 : 0,
                          yakin ? foto.height * y - alan.clientHeight / 2 : 0);
        }
        foto.onload = null;
        if (yakin && !foto.complete) foto.onload = konumlandir;
        else konumlandir();
    }
    function goster(i) {
        sira = (i + resimler.length) % resimler.length;
        const secilen = resimler[sira];
        const bilgi = secilen.closest("figure")?.querySelector("figcaption");
        const sayac = resimler.length > 1 ? (sira + 1) + " / " + resimler.length + " · " : "";
        kutu.querySelector("span").textContent = sayac + (bilgi?.textContent || secilen.alt);
        foto.src = secilen.dataset.buyuk || secilen.dataset.src || secilen.src;
        foto.alt = secilen.alt;
        boyut(false);
        if (!kutu.open) kutu.showModal();
    }
    resimler.forEach((resim,i) => {
        let link = resim.closest("a");
        if (!link) {
            link = document.createElement("a");
            link.href = resim.dataset.buyuk || resim.dataset.src || resim.src;
            resim.before(link);
            link.append(resim);
        }
        link.classList.add("incele");
        link.setAttribute("aria-haspopup","dialog");
        link.setAttribute("aria-label",resim.alt + " · Büyüt");
        link.dataset.ipucu = "Görseli büyütür";
        link.addEventListener("click", olay => {
            if (olay.ctrlKey || olay.metaKey || olay.shiftKey || olay.altKey) return;
            olay.preventDefault();
            goster(i);
        });
    });
    onceki.hidden = sonraki.hidden = resimler.length < 2;
    onceki.onclick = () => goster(sira - 1);
    sonraki.onclick = () => goster(sira + 1);
    buyut.onclick = () => boyut(!foto.classList.contains("yakin"));
    // Büyütülen resmi fareyle sürükleyince bırakma hareketi tıklama sayılmaz.
    let baslangic, suruklendi = false;
    foto.draggable = false;
    foto.onpointerdown = olay => {
        suruklendi = false;
        if (olay.pointerType !== "mouse" || olay.button !== 0 || !foto.classList.contains("yakin")) return;
        const alan = foto.parentElement;
        baslangic = { x:olay.clientX, y:olay.clientY, sol:alan.scrollLeft, ust:alan.scrollTop };
        foto.setPointerCapture(olay.pointerId);
    };
    foto.onpointermove = olay => {
        if (!baslangic) return;
        const x = baslangic.x - olay.clientX, y = baslangic.y - olay.clientY;
        if (Math.hypot(x,y) > 4) suruklendi = true;
        if (suruklendi) foto.parentElement.scrollTo(baslangic.sol + x,baslangic.ust + y);
    };
    foto.onlostpointercapture = () => baslangic = null;
    // Yakınlaştırırken dokunulan ayrıntıyı ortada tut.
    foto.onclick = olay => {
        if (suruklendi) return;
        const yer = foto.getBoundingClientRect();
        boyut(!foto.classList.contains("yakin"),
              (olay.clientX - yer.left) / yer.width, (olay.clientY - yer.top) / yer.height);
    };
    let ilkDokunus;
    foto.addEventListener("touchstart", olay => {
        ilkDokunus = olay.touches.length === 1 ? olay.touches[0] : null;
    }, {passive:true});
    foto.addEventListener("touchcancel", () => ilkDokunus = null);
    foto.addEventListener("touchend", olay => {
        if (!ilkDokunus || resimler.length < 2 || foto.classList.contains("yakin")) return;
        const son = olay.changedTouches[0];
        const fark = son.clientX - ilkDokunus.clientX;
        if (Math.abs(fark) > 55 && Math.abs(fark) > 2 * Math.abs(son.clientY - ilkDokunus.clientY)) {
            if (olay.cancelable) olay.preventDefault();
            goster(sira + (fark < 0 ? 1 : -1));
        }
        ilkDokunus = null;
    }, {passive:false});

    kapat.onclick = () => kutu.close();
    kutu.onclick = olay => { if (olay.target === kutu) kutu.close(); };
    kutu.onkeydown = olay => {
        if (olay.ctrlKey || olay.metaKey || olay.altKey) return;
        if (olay.key === "+" || olay.key === "=") boyut(true);
        if (olay.key === "-") boyut(false);
        if (foto.classList.contains("yakin")) return;
        if (resimler.length > 1 && ["ArrowLeft", "ArrowRight"].includes(olay.key)) {
            olay.preventDefault();
            goster(sira + (olay.key === "ArrowLeft" ? -1 : 1));
        }
    };
}


// İlk dokunuş ana sayfanın içindeyse müziğe de bildir.
if (window !== parent) {
    for (const tur of ["click", "keydown"]) {
        document.addEventListener(tur, olay => {
            // Safari ses iznini dokunma olayı devam ederken kontrol eder.
            if (window.frameElement && typeof parent.sesIzni === "function") parent.sesIzni(olay);
            else parent.postMessage("ses-izni", "*");
        }, {once:true});
    }
}


// Ana sayfada aşağıdaki görselleri ekrana yaklaşınca yükle.
const alttakiResimler = document.querySelectorAll("img[data-src]");
if (alttakiResimler.length && "IntersectionObserver" in window) {
    const gozlemci = new IntersectionObserver(kayitlar => {
        for (const kayit of kayitlar) {
            if (!kayit.isIntersecting) continue;
            const resim = kayit.target;
            resim.src = resim.dataset.src;
            gozlemci.unobserve(resim);
        }
    }, {rootMargin: "280px 0px"});
    for (const resim of alttakiResimler) gozlemci.observe(resim);
} else {
    for (const resim of alttakiResimler) resim.src = resim.dataset.src;
}
