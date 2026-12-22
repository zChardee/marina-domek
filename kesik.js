// Menü ve içerik bağlantıları için tek, küçük ve saydam bir çizim alanı.
const tuval = document.getElementById("bolum-resmi");
const kalem = tuval.getContext("2d");
const zemin = document.getElementById("tahta");
const gecisler = {
    "secim.html": {ses:"kart", sure:2.38, ciz:(t,w,h) => dersSecimi(t,w,h)},
    "iki-bakis.html": {ses:"ayna", sure:2.54, ciz:(t,w,h) => ikiAyna(t,w,h)},
    "yetimhane.html": {ses:"adim", sure:3.30, ciz:(t,w,h) => yetimhane(t,w,h)},
    "biyografi.html": {ses:"mektup", sure:2.86, ciz:(t,w,h,asagi) => biyografi(t,w,h,asagi)}
};
function ilerle(t, bas, son) {
    const oran = Math.max(0, Math.min(1, (t - bas) / (son - bas)));
    return oran * oran * (3 - 2 * oran);
}
function dagilim(i) {
    const deger = Math.sin(i * 78.233) * 43758.54;
    return deger - Math.floor(deger);
}

// İçerikteki düğmenin koordinatları iframe'in sol üst köşesinden başlar.
function dugmeYeri(kaynak) {
    if (kaynak instanceof HTMLElement) return kaynak.getBoundingClientRect();
    const sayfa = aktif.getBoundingClientRect();
    const {x,y,width,height} = kaynak;
    return new DOMRect(x + sayfa.left, y + sayfa.top, width, height);
}

function kutuyuAyarla(bolum,kaynak) {
    const r = dugmeYeri(kaynak);
    let x = r.left+1, y = r.top+1, w = r.width-2, h = r.height-2;
    let asagi = false;
    const mektup = bolum === gecisler["biyografi.html"];
    if (mektup) {
        // Üst menüde yukarıda boşluk yoksa zarf alt kenardan çıkar.
        const ust = r.top-8, alt = innerHeight-r.bottom-8;
        asagi = ust<186 && alt>ust;
        w = Math.min(274, Math.max(210,r.width*1.47), innerWidth-16, (asagi ? alt : ust)*1.13);
        h = w/1.13;
        x = Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2));
        y = asagi ? r.bottom : r.top-h;
    }
    if (w<1 || h<1) return null;
    const oran = Math.min(devicePixelRatio,2);
    tuval.classList.toggle("zarf",mektup);
    tuval.style.left = x+"px";
    tuval.style.top = y+"px";
    tuval.style.width = w+"px";
    tuval.style.height = h+"px";
    tuval.width = Math.round(w*oran);
    tuval.height = Math.round(h*oran);
    kalem.setTransform(oran,0,0,oran,0,0);
    return {w,h,asagi};
}

async function bolumGecisi(bolum,kaynak) {
    if (!kalem) return;
    let kutu;
    function yerlestir() { kutu = kutuyuAyarla(bolum,kaynak); }
    function guncelle(olay) {
        if (kaynak instanceof HTMLElement || olay.source !== aktif.contentWindow) return;
        if (olay.data?.dugmeYeri) {
            kaynak = olay.data.dugmeYeri;
            yerlestir();
        }
    }
    try {
        // Doku yavaş yüklenirse sahneyi düz renklerle de çizebiliriz.
        if (zemin.complete) await zemin.decode().catch(() => {});
        yerlestir();
        if (!kutu) return;
        for (const animasyon of tuval.getAnimations?.() || []) animasyon.cancel();
        tuval.hidden = false;
        window.addEventListener("resize",yerlestir);
        window.addEventListener("message",guncelle);
        await sahneyiOynat(bolum.sure,bolum.ses,t => {
            if (!kutu) return;
            const {w,h,asagi} = kutu;
            kalem.clearRect(0,0,w+1,h+1);
            bolum.ciz(t,w,h,asagi);
        });
    } catch (sorun) {
        console.warn("Bölüm doğrudan açılıyor.",sorun);
    } finally {
        window.removeEventListener("resize",yerlestir);
        window.removeEventListener("message",guncelle);
        sesiBitir();
        // Son kare yeni bölüm belirirken silinir.
        const son = tuval.animate?.([{opacity:1},{opacity:0}],{duration:310, easing:"ease-out", fill:"forwards"});
        function temizle() {
            tuval.hidden = true;
            tuval.width = 1;
            son?.cancel();
        }
        if (son) son.onfinish = temizle;
        else temizle();
    }
}
