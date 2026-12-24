const CENA = 2500;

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
    if (sat < 10 || sat >= 20) {
      throw new Error("Radno vreme je od 10 do 20h.");
    }
    if (pocetakTermina(datum, sat) <= sada) {
      throw new Error("Termin je već počeo ili je prošao.");
    }

    let red = this.baza.prepare("SELECT * FROM igrac WHERE telefon = ?").get(telefon);
    if (!red) {
      this.baza.prepare("INSERT INTO igrac (ime, telefon) VALUES (?, ?)").run(ime, telefon);
      red = this.baza.prepare("SELECT * FROM igrac WHERE telefon = ?").get(telefon);
    }
    const igrac = new Igrac(red.id, red.ime, red.telefon);

    const upis = this.baza
      .prepare("INSERT INTO rezervacija (igrac_id, datum, sat) VALUES (?, ?, ?)")
      .run(igrac.id, datum, sat);

    return new Rezervacija(upis.lastInsertRowid, igrac, datum, sat);
  }
}

module.exports = { ServisRezervacija, CENA };