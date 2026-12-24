const CENA = 2500;
const OTVARANJE = 10;
const ZATVARANJE = 20;

// od "2026-12-19" i 18 pravi datum 19.12.2026. u 18h
function pocetakTermina(datum, sat) {
  return new Date(datum + "T" + sat + ":00");
}

class Igrac {
  constructor(id, ime, telefon) {
    this.id = id;
    this.ime = ime;
    this.telefon = telefon;
  }
}

class Rezervacija {
  constructor(id, igrac, datum, sat) {
    this.id = id;
    this.igrac = igrac;
    this.datum = datum;
    this.sat = sat;
  }

  pocetak() {
    return pocetakTermina(this.datum, this.sat);
  }

  mozeDaSeOtkaze(sada) {
    const sati = (this.pocetak() - sada) / (1000 * 60 * 60);
    return sati >= 24;
  }
}

class ServisRezervacija {
  constructor(baza) {
    this.baza = baza;
  }

  zakazi(ime, telefon, datum, sat, sada) {
    this.proveriTermin(datum, sat, sada);
    if (this.zauzetiSati(datum).includes(sat)) {
      throw new Error("Termin je zauzet.");
    }

    const igrac = this.nadjiIgraca(ime, telefon);
    const upis = this.baza
      .prepare("INSERT INTO rezervacija (igrac_id, datum, sat) VALUES (?, ?, ?)")
      .run(igrac.id, datum, sat);

    return new Rezervacija(upis.lastInsertRowid, igrac, datum, sat);
  }

  otkazi(id, telefon, sada) {
    const rezervacija = this.rezervacijeIgraca(telefon).find((r) => r.id === id);

    if (!rezervacija) {
      throw new Error("Rezervacija nije pronađena.");
    }
    if (!rezervacija.mozeDaSeOtkaze(sada)) {
      throw new Error("Termin može da se otkaže najkasnije 24 sata ranije.");
    }

    this.baza.prepare("DELETE FROM rezervacija WHERE id = ?").run(id);
  }

  slobodniTermini(datum, sada) {
    const zauzeti = this.zauzetiSati(datum);
    const termini = [];

    for (let sat = OTVARANJE; sat < ZATVARANJE; sat++) {
      if (pocetakTermina(datum, sat) > sada) {
        termini.push({ sat: sat, slobodan: !zauzeti.includes(sat) });
      }
    }

    return termini;
  }

  rezervacijeIgraca(telefon) {
    const redovi = this.baza
      .prepare(`
        SELECT rezervacija.*, igrac.ime, igrac.telefon FROM rezervacija
        JOIN igrac ON igrac.id = rezervacija.igrac_id
        WHERE igrac.telefon = ?
        ORDER BY datum, sat
      `)
      .all(telefon);

    return redovi.map((red) => {
      const igrac = new Igrac(red.igrac_id, red.ime, red.telefon);
      return new Rezervacija(red.id, igrac, red.datum, red.sat);
    });
  }

  proveriTermin(datum, sat, sada) {
    if (sat < OTVARANJE || sat >= ZATVARANJE) {
      throw new Error("Radno vreme je od " + OTVARANJE + " do " + ZATVARANJE + "h.");
    }
    if (pocetakTermina(datum, sat) <= sada) {
      throw new Error("Termin je već počeo ili je prošao.");
    }
  }

  zauzetiSati(datum) {
    const redovi = this.baza.prepare("SELECT sat FROM rezervacija WHERE datum = ?").all(datum);
    return redovi.map((red) => red.sat);
  }

  // ako igrac vec postoji ne upisuje ga ponovo
  nadjiIgraca(ime, telefon) {
    const red = this.baza.prepare("SELECT * FROM igrac WHERE telefon = ?").get(telefon);
    if (red) {
      return new Igrac(red.id, red.ime, red.telefon);
    }

    const upis = this.baza.prepare("INSERT INTO igrac (ime, telefon) VALUES (?, ?)").run(ime, telefon);
    return new Igrac(upis.lastInsertRowid, ime, telefon);
  }
}

module.exports = { ServisRezervacija, CENA };
