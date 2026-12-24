// pomocne funkcije koje koriste obe stranice

// "2026-12-19" -> "19.12.2026."
function lepDatum(tekst) {
  const [godina, mesec, dan] = tekst.split("-");
  return dan + "." + mesec + "." + godina + ".";
}

function prikaziPoruku(tekst, greska) {
  const poruka = document.getElementById("poruka");
  poruka.textContent = tekst;
  poruka.className = greska ? "greska" : "poruka";
}

async function posalji(adresa, podaci) {
  const odgovor = await fetch(adresa, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(podaci),
  });
  return { ok: odgovor.ok, podaci: await odgovor.json() };
}
