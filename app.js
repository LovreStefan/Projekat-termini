const express = require("express");
const path = require("path");
const otvoriBazu = require("./baza");
const { ServisRezervacija, CENA } = require("./servis");

// pravi tekst "2026-12-19" od datuma
function datumUTekst(datum) {
  const mesec = String(datum.getMonth() + 1).padStart(2, "0");
  const dan = String(datum.getDate()).padStart(2, "0");
  return datum.getFullYear() + "-" + mesec + "-" + dan;
}

// "2026-12-19" -> "19.12.2026."
function lepDatum(tekst) {
  const [godina, mesec, dan] = tekst.split("-");
  return dan + "." + mesec + "." + godina + ".";
}

// "060/111-1111" -> "0601111111"
function samoBrojevi(tekst) {
  return String(tekst || "").replace(/\D/g, "");
}

// sada je funkcija da bi u testovima moglo da se zada vreme
function napraviApp(putanjaBaze, sada = () => new Date()) {
  const servis = new ServisRezervacija(otvoriBazu(putanjaBaze));
  const app = express();

  // podesavanja
  app.use(express.static(path.join(__dirname, "public")));
  app.use(express.json());

  // ako je datum neispravan ili je prosao, uzima se danasnji
  function proveriDatum(datum) {
    const danas = datumUTekst(sada());

    // datum koji ne postoji, npr. "2026-02-31", Date pretvori u drugi dan
    if (!datum || datumUTekst(new Date(datum + "T12:00")) !== datum) {
      return danas;
    }
    if (datum < danas) {
      return danas;
    }
    return datum;
  }

  // api koji koriste stranice iz public foldera
  app.get("/api/termini", (req, res) => {
    const datum = proveriDatum(req.query.datum);

    res.json({
      datum: datum,
      danas: datumUTekst(sada()),
      cena: CENA,
      termini: servis.slobodniTermini(datum, sada()),
    });
  });

  app.post("/api/zakazi", (req, res) => {
    const podaci = req.body || {};
    const ime = String(podaci.ime || "").trim();
    const sat = parseInt(podaci.sat);
    const telefon = samoBrojevi(podaci.telefon);

    if (!ime || !sat || telefon.length < 8 || proveriDatum(podaci.datum) !== podaci.datum) {
      return res.status(400).json({ greska: "Unesite ime i telefon, pa izaberite termin." });
    }

    try {
      servis.zakazi(ime, telefon, podaci.datum, sat, sada());
      res.json({ poruka: "Termin je zakazan: " + lepDatum(podaci.datum) + " u " + sat + "h." });
    } catch (err) {
      res.status(400).json({ greska: err.message });
    }
  });

  app.post("/api/rezervacije", (req, res) => {
    const telefon = samoBrojevi((req.body || {}).telefon);

    const lista = servis.rezervacijeIgraca(telefon).map((r) => ({
      id: r.id,
      datum: r.datum,
      sat: r.sat,
      mozeDaSeOtkaze: r.mozeDaSeOtkaze(sada()),
    }));
    res.json(lista);
  });

  app.post("/api/otkazi", (req, res) => {
    const podaci = req.body || {};

    try {
      servis.otkazi(Number(podaci.id), samoBrojevi(podaci.telefon), sada());
      res.json({ poruka: "Rezervacija je otkazana." });
    } catch (err) {
      res.status(400).json({ greska: err.message });
    }
  });

  return app;
}

module.exports = napraviApp;
