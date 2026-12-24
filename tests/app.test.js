const request = require("supertest");

test("igrac zakazuje, vidi i otkazuje termin preko sajta", async () => {
  const napraviApp = require("../app");
  const app = napraviApp(":memory:", () => new Date("2026-12-18T12:00"));

  // pocetna stranica postoji
  let odgovor = await request(app).get("/");
  expect(odgovor.text).toContain("Termini za košarku");

  // termini od 10 do 20h
  odgovor = await request(app).get("/api/termini?datum=2026-12-20");
  expect(odgovor.body.termini.length).toBe(10);
  expect(odgovor.body.termini[9].sat).toBe(19);

  // zakazivanje
  const podaci = { ime: "Marko", telefon: "060/111-1111", datum: "2026-12-20", sat: 18 };
  odgovor = await request(app).post("/api/zakazi").send(podaci);
  expect(odgovor.body.poruka).toContain("Termin je zakazan");

  // termin u 18h je sada zauzet
  odgovor = await request(app).get("/api/termini?datum=2026-12-20");
  expect(odgovor.body.termini[8].slobodan).toBe(false);

  // igrac vidi svoju rezervaciju i otkazuje je
  odgovor = await request(app).post("/api/rezervacije").send({ telefon: "0601111111" });
  expect(odgovor.body[0].datum).toBe("2026-12-20");

  const id = odgovor.body[0].id;
  odgovor = await request(app).post("/api/otkazi").send({ telefon: "0601111111", id: id });
  expect(odgovor.body.poruka).toBe("Rezervacija je otkazana.");
});
