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
}

module.exports = { ServisRezervacija, CENA };
