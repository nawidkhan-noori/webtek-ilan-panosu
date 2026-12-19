const ADRES = "ilanlar.json";
const ANAHTAR = "basvuracaklarim";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = {
    "on-yuz": "Ön yüz",
    "arka-uc": "Arka uç",
    veri: "Veri",
    sistem: "Sistem"
};

let ilanlar = [];
let hazir = false;
let basvuracaklarim = [];

// Kaydedilen listeyi okur.
try {
    const kayit = JSON.parse(localStorage.getItem(ANAHTAR) || "[]");

    if (Array.isArray(kayit)) {
        basvuracaklarim = kayit;
    }
} catch (hata) {
    basvuracaklarim = [];
}

// Başvuracaklarım sayacını günceller.
function sayaciGuncelle() {
    $("#liste-sayisi").textContent =
        `Başvuracaklarım: ${basvuracaklarim.length}`;
}

// Sayfanın durumunu gösterir.
function durum(tur, mesaj) {
    $("#durum").dataset.durum = tur;
    $("#durum").textContent = mesaj;
}

// Bir ilan kartı oluşturur.
function kart(ilan) {
    const li = document.createElement("li");
    li.className = "kart";
    li.dataset.id = ilan.id;

    const baslik = document.createElement("h3");
    baslik.textContent = ilan.pozisyon;

    const firma = document.createElement("p");
    firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

    const bilgi = document.createElement("p");
    bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
        `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

    const aciklama = document.createElement("p");
    aciklama.textContent = ilan.aciklama;

    const dugme = document.createElement("button");
    dugme.className = "basvur";
    dugme.type = "button";

    dugme.textContent = basvuracaklarim.includes(Number(ilan.id))
        ? "Listemden çıkar"
        : "Listeme ekle";

    li.append(baslik, firma, bilgi, aciklama, dugme);

    return li;
}

// İlanları ekrana çizer.
function ciz(liste) {
    $("#ilanlar").replaceChildren(...liste.map(kart));

    if (liste.length === 0) {
        durum("bos", "Gösterilecek ilan yok.");
    } else {
        durum("veri", `${liste.length} ilan`);
    }
}

// Alan ve arama kutusuna göre ilanları filtreler.
function filtrele() {
    if (!hazir) {
        return;
    }

    const alan = $("#alan").value;
    const arama = $("#arama").value.trim().toLocaleLowerCase("tr");

    const sonuc = ilanlar.filter(function (ilan) {
        const alanUygun = alan === "" || ilan.alan === alan;

        const aramaUygun =
            ilan.pozisyon.toLocaleLowerCase("tr").includes(arama) ||
            ilan.firma.toLocaleLowerCase("tr").includes(arama);

        return alanUygun && aramaUygun;
    });

    ciz(sonuc);
}

// Olay delegasyonu ile listeye ekleme ve çıkarma.
$("#ilanlar").addEventListener("click", function (event) {
    const dugme = event.target.closest(".basvur");

    if (!dugme) {
        return;
    }

    const id = Number(dugme.closest(".kart").dataset.id);

    let yeniListe;

    if (basvuracaklarim.includes(id)) {
        yeniListe = basvuracaklarim.filter(function (numara) {
            return numara !== id;
        });
    } else {
        yeniListe = [...basvuracaklarim, id];
    }

    try {
        localStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));
        basvuracaklarim = yeniListe;

        dugme.textContent = basvuracaklarim.includes(id)
            ? "Listemden çıkar"
            : "Listeme ekle";

        sayaciGuncelle();
    } catch (hata) {
        alert("Liste kaydedilemedi.");
    }
});

// JSON dosyasından ilanları getirir.
async function baslat() {
    durum("yukleniyor", "İlanlar yükleniyor…");

    try {
        const yanit = await fetch(ADRES);

        if (!yanit.ok) {
            throw new Error("HTTP " + yanit.status);
        }

        ilanlar = await yanit.json();
        hazir = true;
        filtrele();

    } catch (hata) {
        durum("hata", "İlanlar yüklenemedi: " + hata.message);
    }
}

// Olay dinleyicileri
$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);

sayaciGuncelle();
baslat();