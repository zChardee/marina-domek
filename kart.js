// Karttaki iki ayna aynı hatırayı farklı gösterir. Çerçeveleri ilk kullanımda çizeriz.
let cerceveler;
function aynaYap(sag) {
    const resim = document.createElement("canvas");
    resim.width=300;
    resim.height=420;
    const c=resim.getContext("2d");
    c.scale(2,2);
    c.translate(75,105);
    function oval(x,y,renk,kalinlik=0) {
        c.beginPath();
        c.ellipse(0,0,x,y,0,0,Math.PI*2);
        if (kalinlik) {
            c.strokeStyle=renk;
            c.lineWidth=kalinlik;
            c.stroke();
        } else {
            c.fillStyle=renk;
            c.fill();
        }
    }
    const metal=c.createLinearGradient(-45,-54,45,68);
    const dizi=sag?["#5b4649","#efc9a1","#713e39","#311a21","#ce8160","#472a30"]:
        ["#393744","#efe3ce","#928476","#302936","#cbb28c","#514454"];
    dizi.forEach((renk,i)=>metal.addColorStop(i/5,renk));
    c.fillStyle=metal;
    // Ayna başındaki süs ve çerçevenin oyma kenarı.
    const tac=new Path2D("M0 -101 Q3 -89 17 -85 L11 -80 Q18 -80 24 -86 Q24 -78 18 -74 L-18 -74 Q-24 -78 -24 -86 Q-18 -80 -11 -80 L-17 -85 Q-3 -89 0 -101");
    for(let i=0;i<2;i++){
        c.fill(tac);
        c.rotate(Math.PI);
    }
    oval(59,82,"#0f0b11");
    oval(57,80,metal);
    oval(54,77,"#251821");
    oval(50,73,metal);
    for(let k=0;k<80;k++){
        const a=k*Math.PI/40;
        c.beginPath();
        c.arc(52*Math.cos(a),75*Math.sin(a),k%5===0?2.4:1.05,0,Math.PI*2);
        c.fillStyle=metal;c.fill();
    }
    const cam=c.createLinearGradient(-34,-53,34,65);
    cam.addColorStop(0,sag?"#69383d":"#67616d");
    cam.addColorStop(.41,sag?"#301723":"#2c2939");
    cam.addColorStop(1,"#0d0910");
    oval(47,70,cam);
    c.save();
    c.clip();
    c.globalAlpha=.16;
    if(zemin.naturalWidth) c.drawImage(zemin,-102,-78,204,156);
    c.globalAlpha=1;
    const isik=c.createRadialGradient(0,-3,7,0,-3,66);
    isik.addColorStop(0,"#0c030700");isik.addColorStop(1,"#0c0307a6");
    c.fillStyle=isik;c.fillRect(-50,-70,100,140);
    for(let i=0;i<80;i++){
        c.fillStyle=i%3?"#ffdfb553":"#f7e6d779";
        c.fillRect(dagilim(i+31)*98-49,dagilim(i+112)*130-65,1,.85);
    }
    c.restore();
    oval(46,69,"#edd5b77a",.9);
    oval(44,67,"#1b0e18b0",1);
    return resim;
}

// Bir aynadaki hilal söner, diğerindeki göz o tarafa döner.
function yansima(c,t,sag){
    c.save();
    c.beginPath();c.ellipse(0,0,46,69,0,0,Math.PI*2);c.clip();
    if(sag){
        const ac=ilerle(t,.57,1.07)*(1-ilerle(t,2.04,2.28));
        c.save();
        c.scale(1,.035+.965*ac);
        const goz=new Path2D("M-37 0 Q-2 -38 37 -1 Q2 35 -37 0Z");
        c.fillStyle="#e6ccb0";c.fill(goz);
        c.strokeStyle="#140c11";c.lineWidth=3;c.stroke(goz);
        c.clip(goz);
        c.translate(2-14*ilerle(t,.97,1.27),0);
        for(const [r,renk] of [[17,"#27151a"],[14,"#974331"],[10,"#5a1c21"],[7,"#0b070c"]]){
            c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=renk;c.fill();
        }
        c.fillStyle="#fff4d9";c.beginPath();c.arc(-5,-6,3,0,Math.PI*2);c.fill();
        c.restore();
        c.lineWidth=1.3;
        c.strokeStyle="#cf906e";
        c.beginPath(); c.moveTo(-35,-5);c.quadraticCurveTo(-1,-9-41*ac,35,-6);c.stroke();
    } else {
        c.save();
        c.globalAlpha=1-.92*ilerle(t,1.32,1.94);
        c.fillStyle="#f6dfac";
        c.fill(new Path2D("M9 -27 A28 28 0 1 0 26 13 A25 25 0 0 1 9 -27Z M14 -17 L16 -9 L22 -7 L16 -5 L14 3 L12 -5 L6 -7 L12 -9Z"));
        c.restore();
        // Değişmeyen çizgi uçları camın üzerinde dallanır.
        if (t>1.23) {
            const yollar=[
                "M22 4 L6 -3 L-3 -24 L-17 -32 L-32 -64 M-3 -24 L-1 -42 L9 -71",
                "M22 4 L-1 9 L-17 25 L-50 30 M-17 25 L-27 52",
                "M22 4 L17 24 L24 34 L16 71 M17 24 L7 30 L-5 56",
                "M22 4 L34 -18 L49 -21 M22 4 L40 21 L51 21"];
            c.setLineDash([130*ilerle(t,1.23,1.6),200]);
            for (const yol of yollar) {
                const catlak=new Path2D(yol);
                c.strokeStyle="#110c14";c.lineWidth=2.1;c.stroke(catlak);
                c.strokeStyle="#f4dfc8ce";c.lineWidth=.75;c.stroke(catlak);
            }
        }
    }
    const x=180*ilerle(t,.35,1.22)-90;
    c.rotate(.3);
    const parilti=c.createLinearGradient(x-18,0,x+18,0);
    parilti.addColorStop(0,"#fff0");parilti.addColorStop(.52,"#fff1dd5e");parilti.addColorStop(1,"#fff0");
    c.fillStyle=parilti;c.fillRect(x-18,-78,36,156);
    c.restore();
}

function ikiAyna(t,w,h) {
    if(!cerceveler) cerceveler=[aynaYap(false),aynaYap(true)];
    const c=kalem;
    tuval.style.opacity=ilerle(t,0,.18);
    const z=c.createRadialGradient(w*.5,h*.44,0,w*.5,h*.44,w*.8);
    z.addColorStop(0,"#46212b");z.addColorStop(.7,"#110e15");z.addColorStop(1,"#09070a");
    c.fillStyle=z;c.fillRect(0,0,w,h);
    const olcek=Math.min(w/283,h/(h<90 ? 212 : 241));
    c.save();
    c.translate(w/2,h*(h<90 ? .5 : .461));c.scale(olcek,olcek);
    for(let i=0;i<52;i++){
        c.fillStyle="#eac2908c";
        c.fillRect((dagilim(i)-.5)*w/olcek,((dagilim(i+9)+t*.06)%1-.5)*h/olcek,1.3,1.3);
    }
    for(let i=0;i<2;i++){
        const an=t-i*.12;
        const gir=ilerle(an,.02,.5);
        const yon=i?1:-1;
        const aci=yon*.17*Math.sin(an*8)*Math.exp(-1.64*Math.max(0,an));
        c.save();
        c.translate(yon*68,-246*(1-gir)-93);
        c.rotate(aci);
        c.fillStyle="#9a7d61";c.fillRect(-.8,-130,1.6,132);
        c.translate(0,93);
        c.drawImage(cerceveler[i],-75,-105,150,210);
        yansima(c,an,i===1);
        c.restore();
        c.save();
        c.globalAlpha=ilerle(an,.42,.82);
        c.fillStyle="#f5e0ba";c.font="italic 19px Cardo, Georgia, serif";c.textAlign="center";
        if (h>=90) c.fillText(i?"Samarie":"Marina",yon*68,121);
        c.restore();
    }
    c.restore();
    c.strokeStyle="#ae8b65"; c.strokeRect(.5,.5,w-1,h-1);
}
