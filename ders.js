// Üç dersin simgeleri. Kartların dört yüzünü ilk tıklamada bir kez çizip saklarız.
let dersKartlari;
function kartCiz(yuz) {
    const kart = document.createElement("canvas");
    kart.width = 240;
    kart.height = 360;
    const c = kart.getContext("2d");
    c.scale(2, 2);
    c.translate(60, 90);

    const renk = ["#443341", "#50422e", "#294345", "#542131"][yuz];
    const boya = c.createRadialGradient(0, -12, 7, 0, 0, 116);
    boya.addColorStop(0, renk);
    boya.addColorStop(1, "#100d15");
    c.fillStyle = boya;
    c.fillRect(-60, -90, 120, 180);

    // Kâğıt dokusu ve çift yaldızlı kenar.
    for (let i = 0; i < 1250; i++) {
        c.fillStyle = i%2 ? "#f3d2a41c" : "#0002";
        c.fillRect(dagilim(i)*120-60, dagilim(i+41)*180-90, 1, 1);
    }
    c.strokeStyle = "#d0a76f";
    c.lineWidth = 2;
    c.strokeRect(-59,-89,118,178);
    c.lineWidth = 1;
    c.strokeRect(-54,-84,108,168);
    function motif(yol, dolgu) {
        const sekil = new Path2D(yol);
        if (dolgu) {
            c.fillStyle = dolgu;
            c.fill(sekil);
        }
        c.stroke(sekil);
    }
    for (const x of [-1,1]) {
        for (const y of [-1,1]) {
            c.save();
            c.scale(x,y);
            motif("M0 76 H30 Q34 61 47 60 V0 M35 76 L47 65 V76 Z M40 71 L51 81");
            motif("M0 57 Q9 69 27 71 Q10 71 0 65");
            c.restore();
        }
    }
    for (let i=0; i<32; i++) {
        c.rotate(Math.PI/16);
        const uzunluk = i%4 === 0 ? 42 : 38;
        motif("M0 34 V"+uzunluk);
    }
    c.beginPath();
    c.arc(0,0,32,0,Math.PI*2);
    c.stroke();
    c.strokeStyle = "#f8dca3";
    c.lineWidth = 1.6;
    if (yuz === 0) {
        motif("M6 -21 A22 22 0 1 0 21 7 A19 19 0 0 1 6 -21Z", "#be955a");
        motif("M10 -16 L12 -8 L20 -6 L12 -4 L10 4 L8 -4 L0 -6 L8 -8Z","#f9e5b2");
    } else if (yuz === 1) {
        // Okültizm
        motif("M-26 0 Q0 -28 26 0 Q0 28 -26 0Z M0 -24 V-16 M-14 -19 L-10 -14 M14 -19 L10 -14 M0 16 V24");
        motif("M0 -10 A10 10 0 1 1 -.1 -10Z","#c49453");
        motif("M0 -8 Q-8 0 0 8 Q8 0 0 -8Z","#271a19");
    } else if (yuz === 2) {
        // Simya
        motif("M-8 -22 H8 V-18 H5 V-6 L19 14 Q23 21 15 21 H-15 Q-23 21 -19 14 L-5 -6 V-18 H-8Z M-5 -18 H5");
        motif("M-9 4 Q-3 1 1 4 T9 4 L17 16 Q18 18 14 18 H-14 Q-18 18 -17 16Z","#68a59b");
        motif("M-3 -8 H0 M0 -2 H2 M-4 10 H-1 M4 14 H7");
    } else {
        // Kan büyüsü
        motif("M0 -25 C-2 -12 -17 0 -17 10 A17 16 0 0 0 17 10 C17 0 2 -12 0 -25Z","#942635");
        motif("M-10 4 Q-15 14 -5 19 M19 -17 V-5 M13 -11 H25");
    }
    return kart;
}

function dersSecimi(t,w,h) {
    if (!dersKartlari) dersKartlari = [0,1,2,3].map(kartCiz);
    const c = kalem;
    tuval.style.opacity = ilerle(t,0,.17);
    const z = c.createRadialGradient(w/2,h*.55,1,w/2,h*.55,w*.67);
    z.addColorStop(0,"#50313a");
    z.addColorStop(1,"#0e0a10");
    c.fillStyle = z;
    c.fillRect(0,0,w,h);
    const boy = Math.min(h*.76,w*.41);
    const en = boy*2/3;
    const acil = ilerle(t,.31,.86);
    const gir = ilerle(t,0,.46);
    for (const i of [0,2,1]) {
        const yon = i-1;
        const cevir = ilerle(t,.65+.28*i,1.08+.28*i);
        const genislik = Math.cos(cevir*Math.PI);
        const parla = ilerle(t,1.68,1.88)-ilerle(t,1.88,2.31);
        c.save();
        c.translate(w/2+yon*en*1.08*acil, h*(1.48-gir)+Math.abs(yon)*boy*.06*acil);
        c.rotate(yon*(.03+.135*acil) - .22*(1-gir));
        c.scale(Math.max(.018,Math.abs(genislik)), 1+.06*Math.sin(cevir*Math.PI));
        c.shadowColor = "#000a";
        c.shadowBlur = en*.12;
        c.shadowOffsetY = boy*.04;
        c.drawImage(dersKartlari[genislik>0 ? 0 : i+1],-en/2,-boy/2,en,boy);
        c.shadowColor = "transparent";
        c.fillStyle = "rgba(255,227,165,"+(.22*parla+.42*Math.sin(cevir*Math.PI))+")";
        c.fillRect(-en/2,-boy/2,en,boy);
        c.restore();
    }
    // Işık açılan üç kartın üstünden geçer.
    const isik = ilerle(t,1.58,2.26);
    if (isik>0 && isik<1) {
        const x = (w+h)*isik-h*.6;
        const serit = c.createLinearGradient(x,0,x+h*.22,-h*.072);
        serit.addColorStop(0,"#ffe5a800");
        serit.addColorStop(.5,"#ffe5a834");
        serit.addColorStop(1,"#ffe5a800");
        c.fillStyle=serit;
        c.fillRect(0,0,w,h);
    }
}

