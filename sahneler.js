function ayakIzi(){
    const baski=document.createElement("canvas");
    baski.width=146; baski.height=300;
    const c=baski.getContext("2d");
    c.fillStyle="#d4c5ae";
    const taban=new Path2D("M36 21 C54 -3 99 6 118 40 Q143 89 119 143 Q106 169 108 188 Q76 198 47 182 C59 142 -17 92 36 21Z M45 214 Q81 221 111 207 L113 255 Q112 295 72 293 Q29 289 37 251Z");
    c.fill(taban);
    c.save();
    c.clip(taban);
    c.globalCompositeOperation="destination-out";
    c.strokeStyle="black";
    c.lineWidth=5;
    for(let y=21;y<280;y+=21){
        c.beginPath();
        c.moveTo(8,y);c.lineTo(76,y+13);c.lineTo(134,y-2);c.stroke();
    }
    for(let i=0;i<2200;i++){
        c.globalAlpha=dagilim(i+7);
        c.fillRect(146*dagilim(i),300*dagilim(i+9),1+dagilim(i+12)*5,1+dagilim(i+14)*7);
    }
    c.restore();
    return baski;
}
// Zemin ve kapı ilk karede hazırlanır. Her adım aynı taban çizimini kullanır.
let izResmi, koridor;
const adimlar=[.33,.76,1.15,1.59,1.99,2.46,2.89];

function koridorCiz(w,h,yatay) {
    const resim=document.createElement("canvas");
    resim.width=tuval.width; resim.height=tuval.height;
    const c=resim.getContext("2d");
    c.scale(resim.width/w,resim.height/h);
    c.fillStyle="#120f14"; c.fillRect(0,0,w,h);
    const esik=yatay?0:h*.225;
    const kapi=w*.59;
    const en=Math.min(h*.29,w*.24);
    c.save();
    // Ahşabın soğuk gölgede kalan kısmı.
    if(zemin.naturalWidth){
        c.globalAlpha=.72;
        c.drawImage(zemin,0,esik,w,h-esik);
    }
    const karanlik=c.createLinearGradient(0,esik,0,h);
    karanlik.addColorStop(0,"#0a060bed");
    karanlik.addColorStop(.65,"#0b0c18a6");
    karanlik.addColorStop(1,"#07040cbf");
    c.fillStyle=karanlik;
    c.globalAlpha=1;
    c.fillRect(0,esik,w,h-esik);
    c.strokeStyle="#100b13a8";
    if(!yatay){
        // Tahta araları kapıya yaklaştıkça daralır.
        for(let i=-8;i<=8;i++){
            c.beginPath();c.moveTo(kapi+i*w*.054,esik);c.lineTo(kapi+i*w*.21,h);c.stroke();
        }
        c.fillStyle="#0c0a0e";c.fillRect(0,0,w,esik);
        c.fillStyle="#33252a";c.fillRect(0,esik-6,w,3);
        c.fillStyle="#765540";c.fillRect(kapi-en*.58,0,en*1.16,esik);
        c.fillStyle="#120d13";c.fillRect(kapi-en*.55,0,en*1.10,esik);
        c.fillStyle="#322023";c.fillRect(kapi-en*.48,0,en*.96,esik);
        c.strokeStyle="#6c4b3d";c.strokeRect(kapi-en*.39,-7,en*.78,esik*.86);
        c.fillStyle="#c59760";c.beginPath();c.arc(kapi+en*.37,esik*.32,1.6,0,Math.PI*2);c.fill();
    }
    c.restore();
    return resim;
}

function yetimhane(t,w,h) {
    const c=kalem;
    const yatay=h<90;
    if(!izResmi) izResmi=ayakIzi();
    if(!koridor || koridor.width!==tuval.width || koridor.height!==tuval.height) {
        koridor=koridorCiz(w,h,yatay);
    }
    tuval.style.opacity=ilerle(t,0,.19);
    c.save();
    c.drawImage(koridor,0,0,w,h);
    if(yatay) {
        // Üst menüde yolun eksenini yatay çeviriyoruz.
        c.translate(w,0);c.rotate(Math.PI/2);
        [w,h]=[h,w];
        const a=ilerle(t,2.79,3.3);
        const l=c.createLinearGradient(0,0,0,h*.39);
        l.addColorStop(0,"#fdd399af");l.addColorStop(1,"#fdd39900");
        c.fillStyle=l;c.globalAlpha=.18+.82*a;c.fillRect(0,0,w,h*.4);
        c.globalAlpha=1;
    } else {
        // Koridorun ucundaki ışık, son adımla kapı aralanınca genişler.
        const aralik=ilerle(t,2.79,3.30);
        const kapi=w*.59, esik=h*.225, en=Math.min(h*.29,w*.24);
        c.fillStyle="#ffe1aa";
        c.fillRect(kapi-en*.48,esik-1,en*.96,1.3+aralik);
        c.fillRect(kapi+en*(.48-.15*aralik),0,en*.15*aralik,esik);
        const huzme=c.createLinearGradient(0,esik,0,h);
        huzme.addColorStop(0,"#ffd4838a");huzme.addColorStop(.32,"#ebb97637");huzme.addColorStop(1,"#d49f6400");
        c.fillStyle=huzme;
        c.beginPath();
        c.moveTo(kapi-en*.48,esik);c.lineTo(kapi+en*.48,esik);
        c.lineTo(w*(.81+.19*aralik),h);c.lineTo(0,h);c.fill();
        const hale=c.createRadialGradient(kapi+en*.32,esik,0,kapi,esik,h*.51);
        hale.addColorStop(0,"#ffd491d4");hale.addColorStop(1,"#c8924100");
        c.globalAlpha=.24+.73*aralik;
        c.fillStyle=hale;c.fillRect(0,0,w,h);
        c.globalAlpha=1;
    }
    for (let i=1;i<=26;i++){
        const toz=(dagilim(i+81)+1-t*.037)%1;
        c.fillStyle="#ffde9e78";
        c.fillRect(w*dagilim(i+5)+3*Math.sin(i+t),h*toz,1,1);
    }

    for(let i=0;i<adimlar.length;i++){
        const yas=t-adimlar[i];
        if(yas<-.035) continue;
        const bas=ilerle(yas,-.035,.12);
        const yan=i%2 ? 1 : -1;
        const p=i/6;
        const boy=yatay ? Math.min(w*.5,h*.172) : h*(.201-.093*p);
        // Önce yürüyüş yönünü bul, sonra her ayağı o çizginin bir yanına koy.
        const yol=1.35*p-.35*p*p;
        const aci=yatay ? 0 : Math.atan(.79*Math.pow(1-yol,.30));
        const x=yatay ? w*.5 : w*.59-h*.34*Math.pow(1-yol,1.3);
        const y=yatay ? h*(.874-.745*p) : h*(.865-.554*yol);
        c.save();
        c.translate(x,y);
        c.rotate(aci);
        c.translate(yan*boy*.35,0);
        c.rotate(yan*.075);
        c.scale(yan*boy,boy);
        const kal=1-.62*ilerle(yas,.72,2.92);
        const parlak=1-ilerle(yas,.07,.53);
        // Toz halkası önce topukta belirip parmak ucuna doğru ilerler.
        const nokta=.29-.54*bas;
        const s=c.createRadialGradient(0,nokta,.04,0,nokta,.83);
        s.addColorStop(0,"#ffdb9b98");s.addColorStop(1,"#edb87500");
        c.globalAlpha=.80*parlak;
        c.fillStyle=s;c.fillRect(-1,-1.2,2,2.4);
        if(yas<.49){
            const a=ilerle(yas,0,.46);
            c.globalAlpha=(1-a)*.81;
            c.fillStyle="#f6dfba";
            for(let j=0;j<16;j++){
                const r=.21+a*dagilim(i*16+j)*.52;
                c.fillRect(Math.cos(j*2.4)*r,Math.sin(j*2.4)*r-.22*a,.038,.032);
            }
        }
        c.beginPath();c.rect(-.4,.51-bas*1.03,.8,1.08);c.clip();
        c.globalAlpha=kal*(.86+.14*parlak);
        c.drawImage(izResmi,-.255,-.5,.51,1);
        c.restore();
    }
    c.restore();
    c.strokeStyle="#ae8b65"; c.strokeRect(.5,.5,yatay?h-1:w-1,yatay?w-1:h-1);
}


// Beş kâğıt dokusunu birer defa çiz. Katlar hareket ederken bu çizimleri kullan.
const katlar = new Map();
function kagit(noktalar,acik,koyu){
    if (!katlar.has(noktalar)) {
        const kat = document.createElement("canvas");
        kat.width = 576;
        kat.height = 300;
        const c = kat.getContext("2d");
        c.translate(288,150);
        dokuyuCiz(c,noktalar,acik,koyu);
        katlar.set(noktalar,kat);
    }
    kalem.drawImage(katlar.get(noktalar),-288,-150,576,300);
}
function dokuyuCiz(c,noktalar,acik,koyu){
    const yol=new Path2D(noktalar);
    const g=c.createLinearGradient(-240,-155,220,158);
    g.addColorStop(0,acik);g.addColorStop(1,koyu);
    c.fillStyle=g;c.fill(yol);
    c.strokeStyle="#57311e9c";c.lineWidth=1.4;c.stroke(yol);
    c.save();c.clip(yol);
    c.globalAlpha*=.14;
    c.globalCompositeOperation="multiply";
    if(zemin.naturalWidth) c.drawImage(zemin,-420,-550,1180,950);
    c.restore();
}
function muhur(){
    const c=kalem;
    c.save();
    c.translate(0,35);
    const g=c.createRadialGradient(-8,-17,1,0,0,45);
    g.addColorStop(0,"#d56148");g.addColorStop(.68,"#751b1d");g.addColorStop(1,"#310d14");
    c.fillStyle=g;
    c.beginPath();
    for(let i=0;i<100;i++){
        const a=i*Math.PI/50, r=42+2*Math.sin(a*5)+2.2*Math.sin(9*a);
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.closePath();c.fill();
    for(const r of [31,34]){
        c.strokeStyle=r===31?"#e59d75":"#4c1219";
        c.lineWidth=2.3;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
    }
    c.font="italic 42px Cardo, Georgia, serif";c.textAlign="center";
    c.fillStyle="#360910";c.fillText("D",0,15);
    c.fillStyle="#e59d75";c.fillText("D",-1,13);
    c.restore();
}

function biyografi(t,w,h,asagi){
    const c=kalem;
    const gir=ilerle(t,0,.54), ac=ilerle(t,.84,1.59);
    const cik=ilerle(t,1.54,2.15);
    const yon=asagi ? -1 : 1;
    const olcek=Math.min(w/602,h/535);
    tuval.style.opacity=1;
    c.save();
    // Tuval düğmenin kenarında bittiği için zarf önce arkasında gizlidir.
    const basla=asagi ? -113*olcek : h+113*olcek;
    const merkez=asagi ? (158+204*ac)*olcek : h-161*olcek;
    c.translate(w/2,basla+(merkez-basla)*gir);
    c.rotate(yon*(-.08*(1-gir)-.025*Math.sin(Math.PI*ac)));
    const buyut=olcek*(.61+.39*gir);
    c.scale(buyut,buyut);
    // Zarf gövdesi, açılan kapak, mektup ve öndeki katlar sırayla çizilir.
    kagit("M-280 -142 H280 V142 H-280Z","#a7794b","#674126");
    const pli="M-280 -142 L-20 36 Q0 47 20 36 L280 -142Z";
    function kapak(){
        c.save();c.translate(0,-142);c.scale(1,Math.cos(ac*Math.PI));c.translate(0,142);
        kagit(pli,"#e3c495","#ad8058");
        if(t<.84){
            muhur();
            // Kırılma sesi gelmeden hemen önce mumda ince bir çatlak açılır.
            c.strokeStyle="#310d14";
            c.lineWidth=2.2;
            c.setLineDash([100*ilerle(t,.67,.84),110]);
            c.stroke(new Path2D("M0 -6 L-6 20 L7 36 L-4 58 L0 77"));
        }
        c.restore();
    }
    if(ac>=.5)kapak();
    c.save();
    c.translate(0, -202*cik - 6*Math.sin(Math.PI*ilerle(t,2.21,2.73)));
    c.rotate(-.045*Math.sin(Math.PI*cik));
    kagit("M-253 -128 H253 V124 H-253Z","#f2ddb6","#c7a877");
    c.strokeStyle="#99603d99";c.lineWidth=1;
    c.strokeRect(-239,-114,478,224);
    const golge=c.createLinearGradient(0,-155+202*cik,0,15+202*cik);
    golge.addColorStop(0,"#48210f00");
    golge.addColorStop(1,"#48210f4d");
    c.fillStyle=golge;
    c.fillRect(-253,-128,506,252);
    c.globalAlpha*=ilerle(t,1.68,2.07);
    c.textAlign="center";
    c.fillStyle="#60432d";c.font="22px Cardo, Georgia, serif";
    c.fillText("P R E H E V I L",0,-75);
    c.font="italic 44px Cardo, Georgia, serif";c.fillStyle="#3a201a";
    c.fillText("Marina,",0,-23);
    c.fillText("Anneni kaybettik.",0,26,452);
    c.font="italic 28px Cardo, Georgia, serif";c.fillText("Baban",137,82);
    c.restore();
    kagit("M-280 -142 L0 49 L280 -142 V142 H-280Z","#d5b486","#ad835b");
    kagit("M-280 142 L-21 -5 Q0 -17 21 -5 L280 142Z","#eed2a0","#c09b6d");
    if(ac<.5)kapak();
    // Kırmızı mühür iki parçaya ayrılıp masaya düşüyor.
    if(t>=.84 && t<1.62){
        const p=(t-.84)/.78;
        c.save();
        c.globalAlpha*=1-ilerle(p,.34,.85);
        for(let i=1;i<=14;i++){
            const hiz=dagilim(i+71);
            c.fillStyle=i%3 ? "#78181c" : "#b63e2a";
            c.fillRect(Math.cos(i*2.4)*p*(70+hiz*140),35-p*hiz*144+374*p*p,3+hiz*4,4+hiz*3);
        }
        c.restore();
        for(const yon of [-1,1]){
            c.save();
            c.globalAlpha*=1-ilerle(p,.45,1);
            c.translate(yon*83*p,35+420*p*p-84*p);
            c.rotate(yon*p*2.6);
            c.beginPath();c.moveTo(0,-60);c.lineTo(-6,-15);c.lineTo(7,1);
            c.lineTo(-4,23);c.lineTo(0,60);c.lineTo(yon*60,60);c.lineTo(yon*60,-60);c.clip();
            c.translate(0,-35);muhur();c.restore();
        }
    }
    c.restore();
}
