// Bir eşyayı seçince vitrin aynı yerde kalır, içindeki resim ve not değişir.
const esyalar = document.querySelectorAll(".esya-listesi button");
for (const esya of esyalar) {
    esya.addEventListener("click", function () {
        if (esya.getAttribute("aria-pressed") === "true") return;
        document.querySelector(".esya-vitrini").animate?.(
            [{opacity:.45, transform:"translateY(5px)"}, {opacity:1, transform:"none"}],
            {duration:240, easing:"ease-out"}
        );
        for (const diger of esyalar) diger.setAttribute("aria-pressed", String(diger === esya));
        document.getElementById("esya-resmi").src = esya.querySelector("img").src;
        document.getElementById("esya-adi").textContent = esya.querySelector("strong").textContent;
        document.getElementById("esya-etkisi").textContent = esya.dataset.etki;
        document.getElementById("esya-notu").textContent = esya.dataset.not;
    });
}


// Eşyalar arasında ok tuşlarıyla da gezilebilir.
document.querySelector(".esya-listesi").addEventListener("keydown", olay => {
    const sutun = esyalar[0].offsetTop === esyalar[1].offsetTop ? 2 : 1;
    const adim = {ArrowRight:1, ArrowLeft:-1, ArrowDown:sutun, ArrowUp:-sutun}[olay.key];
    if (!adim) return;
    olay.preventDefault();
    const konum = [...esyalar].indexOf(olay.target);
    const digeri = esyalar[(konum + adim + esyalar.length) % esyalar.length];
    digeri.focus();
    digeri.click();
});
