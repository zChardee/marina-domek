// Defter için göz, her işaret için etkisini çağrıştıran ayrı bir çizim.
const motifler = {
    defter: "M-34 0 Q0 -38 34 0 Q0 38 -34 0 M0 -12 A12 12 0 1 1 -.1 -12 M0 -8 Q-6 0 0 8 Q6 0 0 -8",
    "gro-goroth": "M-18 15 L19 -29 L30 -31 L28 -19 L-15 18 M-24 4 L-4 24 M-16 16 L-28 28 M-31 24 L-24 31 M-3 3 L21 -21",
    sylvian: "M0 30 Q-20 16 -22 -16 Q-9 -18 0 -30 Q9 -18 22 -16 Q20 16 0 30 M0 15 Q-21 -1 0 -13 Q21 -1 0 15 M0 15 V-5",
    "alll-mer": "M0 -30 L26 -19 Q24 16 0 31 Q-24 16 -26 -19 Z M0 -18 V18 M-13 -5 H13",
    rher: "M9 -29 A30 30 0 1 0 29 9 Q-12 17 9 -29 M17 -21 L19 -14 L26 -12 L19 -10 L17 -3 L15 -10 L8 -12 L15 -14 Z",
    vinushka: "M0 31 V-5 Q-15 -17 0 -33 Q15 -17 0 -5 M0 13 Q-24 12 -27 -14 Q-4 -10 0 13 Q25 10 27 -14 Q4 -10 0 13 M-13 28 L0 19 L13 28",
    "korku-aclik": "M-30 -22 L-7 -16 L0 24 L7 -16 L30 -22 L0 33 Z M-32 -7 L-20 -4 M32 -7 L20 -4 M0 -32 L4 -24 L0 -16 L-4 -24 Z"
};

// SVG yolundaki noktaları geçişin başında ölç. Her karede aynı diziyi kullan.
function muhurSahnesi(hedef) {
    const yol = document.createElementNS("http://www.w3.org/2000/svg","path");
    yol.setAttribute("d", motifler[hedef.split("#")[1]] || motifler.defter);
    const uzunluk = yol.getTotalLength();
    const iz = Array.from({length:181}, (_,i) => yol.getPointAtLength(uzunluk*i/180));
    function ciz(t,w,h) {
        const c = kalem;
        const tamam = ilerle(t,.18,1.14);
        const parlak = ilerle(t,1,1.16) - ilerle(t,1.16,1.62);
        tuval.style.opacity = ilerle(t,0,.15);
        c.save();
        c.translate(w/2,h/2);
        const boy = Math.min(w,h)/115;
        const fon = c.createRadialGradient(0,0,0,0,0,boy*69);
        fon.addColorStop(0,"#622931");
        fon.addColorStop(1,"#100e15");
        c.fillStyle = fon;
        c.fillRect(-w/2,-h/2,w,h);
        c.scale(boy,boy);
        c.lineCap = c.lineJoin = "round";
        c.lineWidth = h<88 ? 2.4 : 1.3;
        c.strokeStyle = "#c59861";
        const tur = 2*Math.PI;
        for (let yon of [-1,1]) {
            c.beginPath();
            c.arc(0,0,yon<0?40:46,-Math.PI/2,-Math.PI/2+yon*tur*ilerle(t,.02,.86),yon<0);
            c.stroke();
        }
        c.save();
        c.rotate(.35*(1-tamam));
        c.fillStyle="#f4c688";
        for (let i=0;i<48*ilerle(t,.16,1);i++) {
            c.rotate(tur/48);
            if (i%6===5) {
                c.beginPath();
                c.moveTo(0,39); c.lineTo(3,46); c.lineTo(0,54); c.lineTo(-3,46); c.fill();
            } else c.fillRect(-.6,42,1.2,3);
        }
        c.restore();

        c.lineWidth = h<88 ? 5 : 3;
        c.strokeStyle = "#ffe4aa";
        c.shadowColor = "#ff9d45";
        c.shadowBlur = boy*(4+parlak*12);
        const punta = Math.floor(tamam*180);
        c.beginPath();
        for (let i=0; i<=punta; i++) {
            const p = iz[i];
            if (!i || Math.hypot(p.x-iz[i-1].x,p.y-iz[i-1].y)>4) c.moveTo(p.x,p.y);
            else c.lineTo(p.x,p.y);
        }
        c.stroke();
        c.shadowBlur = 0;
        c.fillStyle = "#fff1c8";
        if (punta>0 && punta<180) {
            const nokta = iz[punta];
            c.beginPath(); c.arc(nokta.x,nokta.y,3,0,tur); c.fill();
        }
        for (let i=1;i<=34;i++) {
            const yas = t-.18-dagilim(i)*.91;
            if (yas<0 || yas>.52) continue;
            const p = iz[Math.floor(180*ilerle(t-yas,.18,1.14))];
            c.globalAlpha = 1-yas/.52;
            c.fillRect(p.x+yas*(dagilim(i+37)-.5)*40,p.y-33*yas,1.7,1.7);
        }
        c.globalAlpha = parlak*.8;
        for (let yon of [1,-1]) {
            c.scale(-1,1);
            c.beginPath(); c.moveTo(0,-1); c.lineTo(76+20*parlak,0); c.lineTo(0,1); c.fill();
        }
        c.restore();
    }
    return {sure:1.68,ses:"kart",ciz};
}
