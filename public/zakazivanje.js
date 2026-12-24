const poljeDatum = document.getElementById("datum");
const tabela = document.getElementById("termini");

async function ucitajTermine() {
  const odgovor = await fetch("/api/termini?datum=" + poljeDatum.value);
  const podaci = await odgovor.json();

  poljeDatum.value = podaci.datum;
  poljeDatum.min = podaci.danas;
  document.getElementById("cena").textContent = podaci.cena;
  document.getElementById("naslov-dana").textContent = lepDatum(podaci.datum);

  tabela.innerHTML = "";
  if (podaci.termini.length === 0) {
    tabela.innerHTML = "<tr><td>Za ovaj dan više nema termina.</td></tr>";
  }

  for (const termin of podaci.termini) {
    const red = document.createElement("tr");

    const vreme = document.createElement("td");
    vreme.textContent = termin.sat + " - " + (termin.sat + 1) + "h";

    const akcija = document.createElement("td");
    if (termin.slobodan) {
      const dugme = document.createElement("button");
      dugme.textContent = "Zakaži";
      dugme.addEventListener("click", () => zakazi(termin.sat));
      akcija.appendChild(dugme);
    } else {
      akcija.textContent = "Zauzeto";
    }

    red.appendChild(vreme);
    red.appendChild(akcija);
    tabela.appendChild(red);
  }
}

async function zakazi(sat) {
  const ime = document.getElementById("ime").value;
  const telefon = document.getElementById("telefon").value;

  if (!ime || !telefon) {
    prikaziPoruku("Unesite ime i telefon, pa izaberite termin.", true);
    return;
  }
  if (!confirm("Zakazati termin u " + sat + "h?")) {
    return;
  }

  const odgovor = await posalji("/api/zakazi", { ime: ime, telefon: telefon, datum: poljeDatum.value, sat: sat });
  if (odgovor.ok) {
    prikaziPoruku(odgovor.podaci.poruka, false);
  } else {
    prikaziPoruku(odgovor.podaci.greska, true);
  }
  ucitajTermine();
}

poljeDatum.addEventListener("change", ucitajTermine);
ucitajTermine();
