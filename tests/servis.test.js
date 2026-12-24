const otvoriBazu = require("../baza");
const { ServisRezervacija } = require("../servis");

// u testovima je uvek 18.12.2026. u 12h
const sada = new Date("2026-12-18T12:00");
const sutra = "2026-12-19";

let servis;

beforeEach(() => {
  servis = new ServisRezervacija(otvoriBazu(":memory:"));
});

test("zakazuje slobodan termin", () => {
  const rezervacija = servis.zakazi("Marko", "0601111111", sutra, 18, sada);

  expect(rezervacija.datum).toBe(sutra);
  expect(rezervacija.sat).toBe(18);
  expect(rezervacija.igrac.ime).toBe("Marko");
});

test("ne moze da se zakaze van radnog vremena ni termin koji je prosao", () => {
  // pre 10h i u 20h teren ne radi
  expect(() => servis.zakazi("Marko", "0601111111", sutra, 9, sada)).toThrow("Radno vreme");
  expect(() => servis.zakazi("Marko", "0601111111", sutra, 20, sada)).toThrow("Radno vreme");

  // danas u 12h je vec pocelo
  expect(() => servis.zakazi("Marko", "0601111111", "2026-12-18", 12, sada)).toThrow("već počeo");
});

test("ne moze da se zakaze zauzet termin", () => {
  servis.zakazi("Marko", "0601111111", sutra, 18, sada);

  expect(() => servis.zakazi("Jovan", "0602222222", sutra, 18, sada)).toThrow("Termin je zauzet");
});

test("ne moze da se otkaze tudja rezervacija", () => {
  const rezervacija = servis.zakazi("Marko", "0601111111", sutra, 18, sada);

  expect(() => servis.otkazi(rezervacija.id, "0602222222", sada)).toThrow("nije pronađena");
});

test("termin se otkazuje najkasnije 24 sata ranije", () => {
  const rezervacija = servis.zakazi("Marko", "0601111111", sutra, 18, sada);
  const pre23sata = new Date("2026-12-18T19:00");
  const pre24sata = new Date("2026-12-18T18:00");

  expect(() => servis.otkazi(rezervacija.id, "0601111111", pre23sata)).toThrow("24 sata");

  // na vreme, pa je termin opet slobodan
  servis.otkazi(rezervacija.id, "0601111111", pre24sata);
  expect(servis.zakazi("Jovan", "0602222222", sutra, 18, sada).sat).toBe(18);
});
