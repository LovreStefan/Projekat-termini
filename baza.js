const { DatabaseSync } = require("node:sqlite");

// otvara bazu i pravi tabele ako jos ne postoje
function otvoriBazu(putanja) {
  const baza = new DatabaseSync(putanja);
  baza.exec("PRAGMA foreign_keys = ON");

  baza.exec(`
    CREATE TABLE IF NOT EXISTS igrac (
      id INTEGER PRIMARY KEY,
      ime TEXT NOT NULL,
      telefon TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS rezervacija (
      id INTEGER PRIMARY KEY,
      igrac_id INTEGER NOT NULL REFERENCES igrac (id),
      datum TEXT NOT NULL,
      sat INTEGER NOT NULL CHECK (sat BETWEEN 10 AND 19), -- poslednji termin pocinje u 19h
      UNIQUE (datum, sat)
    );
  `);

  return baza;
}

module.exports = otvoriBazu;
