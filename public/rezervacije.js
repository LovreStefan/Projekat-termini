const forma = document.getElementById("forma");
const poljeTelefon = document.getElementById("telefon");
const tabela = document.getElementById("rezervacije");

async function ucitajRezervacije() {
  const odgovor = await posalji("/api/rezervacije", { telefon: poljeTelefon.value });
  const rezervacije = odgovor.podaci;

  tabela.innerHTML = "";
  if (rezervacije.length === 0) {
    tabela.innerHTML = "<tr><td>Nema rezervacija za ovaj broj.</td></tr>";
  }

  for (const r of rezervacije) {
    const red = document.createElement("tr");

    const vreme = document.createElement("td");
    vreme.textContent = lepDatum(r.datum) + " u " + r.sat + "h";

    const akcija = document.createElement("td");
    if (r.mozeDaSeOtkaze) {
      const dugme = document.createElement("button");
      dugme.textContent = "Otkaži";
      dugme.addEventListener("click", () => otkazi(r.id));
      akcija.appendChild(dugme);
    } else {
      akcija.textContent = "Kasno za otkazivanje";
    }

    red.appendChild(vreme);
    red.appendChild(akcija);
    tabela.appendChild(red);
  }
}

async function otkazi(id) {
  if (!confirm("Otkazati termin?")) {
    return;
  }

  const odgovor = await posalji("/api/otkazi", { id: id, telefon: poljeTelefon.value });
  if (odgovor.ok) {
    prikaziPoruku(odgovor.podaci.poruka, false);
  } else {
    prikaziPoruku(odgovor.podaci.greska, true);
  }
  ucitajRezervacije();
}

forma.addEventListener("submit", (e) => {
  e.preventDefault();
  ucitajRezervacije();
});
