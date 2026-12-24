const CENA = 2500;
const OTVARANJE = 10;
const ZATVARANJE = 20;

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
}

class ServisRezervacija {
  constructor(baza) {
    this.baza = baza;
  }

  zakazi(ime, telefon, datum, sat, sada) {
    this.proveriTermin(datum, sat, sada);

    const zauzet = this.baza
      .prepare("SELECT id FROM rezervacija WHERE datum = ? AND sat = ?")
      .get(datum, sat);
    if (zauzet) {
      throw new Error("Termin je zauzet.");
    }

    const igrac = this.nadjiIgraca(ime, telefon);
    const upis = this.baza
      .prepare("INSERT INTO rezervacija (igrac_id, datum, sat) VALUES (?, ?, ?)")
      .run(igrac.id, datum, sat);

    return new Rezervacija(upis.lastInsertRowid, igrac, datum, sat);
  }

  // pomocne metode

  proveriTermin(datum, sat, sada) {
    if (sat < OTVARANJE || sat >= ZATVARANJE) {
      throw new Error("Radno vreme je od " + OTVARANJE + " do " + ZATVARANJE + "h.");
    }
    if (pocetakTermina(datum, sat) <= sada) {
      throw new Error("Termin je već počeo ili je prošao.");
    }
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
