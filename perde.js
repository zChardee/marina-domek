// Perde, el çizimiyle aynı ölçekte hesaplanır.
const perde = document.getElementById("perde");
const el = perde.querySelector("img");
const yuzey = perde.querySelector("canvas");
const firca = yuzey.getContext("2d");
const parmaklar = [[1280,115],[1344,300],[1325,465],[1174,625]];
const kol = document.createElement("canvas");
const hale = document.createElement("canvas");

// Gömlek kolunun çizim sınırı siyahın içinde kaybolur.
function koluHazirla() {
    kol.width = el.naturalWidth;
    kol.height = el.naturalHeight;
    const c = kol.getContext("2d");
    // Telefon ve bilgisayarda parmakların yeri aynı kalsın.
    c.scale(kol.width/1536, kol.height/1024);
    c.drawImage(el,0,0,1536,1024);
    const soluk = c.createLinearGradient(0,1024,480,510);
    soluk.addColorStop(0,"transparent");
    soluk.addColorStop(.36,"#0003");
    soluk.addColorStop(1,"black");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = soluk;
    c.fillRect(0,0,1536,1024);
    // Kolun kesildiği iki kenarı da gölgeye karıştır.
    for(const maske of [c.createLinearGradient(0,0,235,0),c.createLinearGradient(0,1024,0,835)]){
        maske.addColorStop(0,"transparent");
        maske.addColorStop(1,"black");
        c.fillStyle=maske;
        c.fillRect(0,0,1536,1024);
    }
    hale.width = kol.width/2;
    hale.height = kol.height/2;
    const isik = hale.getContext("2d");
    isik.shadowColor = "#f5ebff";
    isik.shadowBlur = 18*hale.width/1536;
    isik.shadowOffsetX = hale.width;
    isik.drawImage(kol,-hale.width,0,hale.width,hale.height);
}

// Bir kıvrımın gölgeli ve ışık alan yüzünü bir kez çiziyoruz.
// Aynı dokuyu her parmağın dibinde farklı boy ve açıyla kullanıyoruz.
function katDokusu() {
    const doku = document.createElement("canvas");
    doku.width = 132;
    doku.height = 132;
    const c = doku.getContext("2d");
    // Kıvrım parmak ucunda ince, uzağa doğru yayvan.
    for (let x=0; x<doku.width; x++) {
        const p = x/doku.width;
        const en = 4 + 53*Math.sin(p*1.55);
        const orta = 66 - 9*Math.sin(p*Math.PI);
        const renk = c.createLinearGradient(0,orta-en,0,orta+en);
        renk.addColorStop(0, "#05030800");
        renk.addColorStop(.31, "#030204dc");
        renk.addColorStop(.46, "#09070dbf");
        renk.addColorStop(.59, "#a391a2a6");
        renk.addColorStop(.73, "#5b4c63a0");
        renk.addColorStop(1, "#20152400");
        c.globalAlpha = 1-ilerle(p,.08,1);
        c.fillStyle = renk;
        c.fillRect(x,0,1,doku.height);
    }
    return doku;
}
// İki kanat her karede aynı gölgeyi kullanır.
function golgeCiz() {
    const doku = document.createElement("canvas");
    doku.width = doku.height = 360;
    const c = doku.getContext("2d");
    const renk = c.createRadialGradient(180,180,8,180,180,180);
    renk.addColorStop(0,"#403440");
    renk.addColorStop(.55,"#19151e");
    renk.addColorStop(1,"black");
    c.fillStyle = renk;
    c.fillRect(0,0,360,360);
    return doku;
}
const perdeGolgesi = golgeCiz();
const kivrim = katDokusu();
const acilar = [
    [-2.76,-2.33,-1.92,-1.54,-1.28],
    [-2.98,-2.64,-2.22],
    [2.99,2.60,2.22],
    [2.64,2.28,1.9,1.52,1.27]
];

function kat(x,y,aci,uzunluk,genislik,gerilim) {
    const c = firca;
    c.save();
    c.translate(x,y);
    c.rotate(aci);
    const boy = uzunluk*(.22+.78*gerilim);
    const en = genislik*(.52+.48*gerilim);
    c.drawImage(kivrim,0,-en/2,boy,en);
    c.restore();
}

// Bütün süreler saniye. Sağ ve sol kanat aynı hareketi paylaşır.
// ?acilis=perde bağlantısında ellerin arasından doğrudan sayfa görünür.
const isiksiz = new URLSearchParams(location.search).get("acilis") === "perde";
const perdeSuresi = 4.25;
const isikSuresi = 720; // milisaniye
function gerilme(t) {
    // Hafif bir gölge önce tutulan noktayı belli eder, sonra kumaş gerilir.
    return .28*ilerle(t,1.31,1.92) + .72*ilerle(t,1.62,2.98);
}

function kanadiCiz(t,w,h,yon) {
    const c = firca;
    const olcek = Math.min(w*.74,h*.81,870)/1536;
    const orta = w/2;
    const uzan = ilerle(t,.28,1.50);
    const tut = ilerle(t,1.24,1.65);
    // Tek bir çekiş. Parmaklar hızlandıkça üst ve alt kenarlar da onları izler.
    const cek = ilerle(t,1.57,4.24);
    const gerilim = gerilme(t);
    const kenar = orta+1 - (orta+3)*ilerle(t,2.04,4.25);
    const kavrama = orta - (orta + 105*olcek)*cek;
    const elX = kavrama - olcek*(1337 + 301*(1-uzan) + 16*(1-tut));
    const elY = h/2 + olcek*(-362-yon*29 + 190*(1-uzan) +
        43*cek + yon*17*Math.sin(Math.PI*cek));
    c.save();
    if(yon<0){ c.translate(w,0); c.scale(-1,1); }
    // Kumaş henüz gerilmediyse düz siyahın üstünde yalnızca eli çiz.
    if (!gerilim) {
        c.globalAlpha = uzan;
        c.drawImage(kol,elX,elY,1536*olcek,1024*olcek);
        c.restore();
        return;
    }

    // Kapalı kumaşın her noktası önce orta çizgide. Kısa parmak biraz
    // sonra yük alır. Bu sayede ilk anda aşağıda ayrı bir boşluk oluşmaz.
    const gecikme = [.035,0,.025,.09];
    const noktalar = parmaklar.map(([x,y],i) => {
        const pay = ilerle(t,1.50+gecikme[i],2.24+gecikme[i]);
        return [kavrama+1 - (1361-x)*olcek*pay, elY+y*olcek];
    });
    const ilk = noktalar[0], son = noktalar[3];
    c.beginPath();
    c.moveTo(-w,0);
    c.lineTo(kenar,0);
    c.bezierCurveTo(kenar,ilk[1]*.32,ilk[0]+(kenar-ilk[0])*.13,ilk[1]*.68,ilk[0],ilk[1]);
    for(let i=1;i<4;i++){
        const [x,y]=noktalar[i], [u,v]=noktalar[i-1];
        const b = 30*olcek*gerilim;
        c.bezierCurveTo(u+b,v+(y-v)*.37,x+b,y-(y-v)*.36,x,y);
    }
    c.bezierCurveTo(son[0]+(kenar-son[0])*.16,son[1]+(h-son[1])*.29,kenar,h*.74,kenar,h);
    c.lineTo(-w,h);
    c.closePath();
    c.fillStyle = "black";
    c.fill();

    if (gerilim>0) {
        c.save();
        c.clip();
        c.translate(elX,elY);
        c.scale(olcek,olcek);
        c.globalAlpha = gerilim;
        c.drawImage(perdeGolgesi,300,-535,1800,1800);
        // Önce kısa çizgiler oluşur. Gerginlik dışa yayıldıkça uzarlar.
        parmaklar.forEach(([x,y],i)=>{
            acilar[i].forEach((a,j)=>{
                const an = t-gecikme[i]-.065*(j%3);
                const g = gerilme(an);
                c.globalAlpha = g*(.64+.22*(j%2));
                const egim = .12*(1-g)*yon+.07*Math.sin(i+j+cek*3)*cek;
                kat(x-25,y,a+egim,590+135*(j%3),142+34*(j%2),g);
            });
        });
        c.restore();
        c.globalAlpha = uzan * gerilim * .5;
        c.drawImage(hale,elX,elY,1536*olcek,1024*olcek);
    }
    c.globalAlpha = uzan;
    c.drawImage(kol,elX,elY,1536*olcek,1024*olcek);
    c.restore();
}


function perdeKaresi(t, ustSinir) {
    const w=perde.clientWidth, h=perde.clientHeight;
    const oran=Math.min(devicePixelRatio,ustSinir,1920/Math.max(w,h));
    if(yuzey.width!==Math.round(w*oran)||yuzey.height!==Math.round(h*oran)){
        yuzey.width=Math.round(w*oran);yuzey.height=Math.round(h*oran);
    }
    firca.setTransform(oran,0,0,oran,0,0);
    if (!gerilme(t)) {
        firca.fillStyle = "black";
        firca.fillRect(0,0,w+1,h+1);
    } else firca.clearRect(0,0,w+1,h+1);
    if (t < .28 || t >= perdeSuresi) return;
    kanadiCiz(t,w,h,1);
    kanadiCiz(t,w,h,-1);
    if (isiksiz) return;
    const isik=Math.sin(Math.PI*ilerle(t,1.19,1.86));
    if(isik>0){
        const g=firca.createLinearGradient(0,h*.12,0,h*.88);
        g.addColorStop(0,"#fff0");g.addColorStop(.5,"white");g.addColorStop(1,"#fff0");
        firca.globalAlpha=isik*.8;
        firca.fillStyle=g;
        firca.fillRect(w/2-.75,h*.12,1.5,h*.76);
        firca.globalAlpha=1;
    }
}

function acilisiBitir(){
    sesiBitir();
    perde.close();
    if (document.activeElement === document.body) {
        document.body.tabIndex = -1;
        document.body.focus({preventScroll:true});
    }
    perde.style.backgroundColor="";
    perde.querySelector(".ses-tusu").style.opacity="";
    perde.querySelector(".ses-tusu").style.visibility = "";
    yuzey.width=1;
}
async function acilisiOynat(){
    if(gecisSuruyor || perde.open || !firca || !perde.showModal) return;
    perde.showModal();
    // Ses düğmesine ancak Tab ile gelindiğinde ipucu gösterilsin.
    perde.focus({preventScroll:true});
    try{
        // Ekran dönerken picture başka bir dosyaya geçerse yeni resmi bekle.
        try { await el.decode(); }
        catch { if (!el.complete || !el.naturalWidth) await el.decode(); }
        if(!perde.open)return;
        if (kol.dataset.resim !== el.currentSrc) {
            koluHazirla();
            kol.dataset.resim = el.currentSrc;
        }
        let sonKare = 0, yavasKare = 0;
        const sesDugmesi = perde.querySelector(".ses-tusu");
        // Işıksız sürümde menü görünmeden önce geçici ses düğmesini gizle.
        const tusBitis = isiksiz ? 2.32 : perdeSuresi;
        await sahneyiOynat(perdeSuresi, "acilis", t => {
            // Üç kare üst üste gecikirse ekran pikseli başına tek piksel çiz.
            // Hareket, süre ve çizimin ekrandaki boyutu aynı kalır.
            if (yavasKare < 3) yavasKare = t - sonKare > .045 ? yavasKare + 1 : 0;
            sonKare = t;
            perdeKaresi(t, yavasKare < 3 ? 1.5 : 1);
            if (t === 0) perde.style.backgroundColor = isiksiz ? "transparent" : "white";
            sesDugmesi.style.opacity = 1-ilerle(t,tusBitis-.27,tusBitis);
            if (isiksiz && t >= tusBitis) sesDugmesi.style.visibility = "hidden";
        });
        // Çizimi bırak. Yavaş bir kare ışığın süresinden çalmasın.
        yuzey.width = 1;
        aktif.contentWindow.postMessage("perde-acildi", "*");
        if (isiksiz) return;
        // Menü ve içerik aynı beyaz katmanın arkasından birlikte görünür.
        const isik = perde.animate([{opacity:1}, {opacity:0}], {
            duration: isikSuresi, easing: "ease-in-out", fill: "forwards"
        });
        await isik.finished;
        isik.cancel();
    } catch (sorun) {
        console.warn("Açılış çizilemedi.", sorun);
    } finally { acilisiBitir(); }
}
perde.addEventListener("cancel",olay=>olay.preventDefault());
window.addEventListener("message",function(olay){
    if(olay.source===aktif.contentWindow && olay.data==="acilisi-izle")acilisiOynat();
});
document.documentElement.classList.remove("bekle");
acilisiOynat();
