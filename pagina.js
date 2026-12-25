"use strict";
(() => {
  const el = (id) => document.getElementById(id);
  const dati = window.DATI || {};
  const emailValida = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t);
  const telefonoValido = (t) => /^\+?[\d\s./()-]+$/.test(t) && t.replace(/\D/g, "").length >= 8 && t.replace(/\D/g, "").length <= 15;
  // Senza titolare e email validi la pagina resta una bozza: niente invio.
  const attiva = Boolean((dati.titolare || "").trim()) && emailValida(dati.email || "");
  const valore = (id) => el(id).value.replace(/\s+/g, " ").trim();

  if (attiva) el("titolare").textContent = `${dati.titolare.trim()}, ${dati.email}`;
  else el("bozza").hidden = false;
  el("prepara").disabled = false;

  const regole = {
    negozio: (v) => (v ? "" : "Scrivi il nome del negozio."),
    vendi: (v) => (v ? "" : "Scrivi cosa vendi."),
    fornitori: (v) => (v ? "" : "Scegli quanti fornitori hai."),
    acquisti: (v) => (v ? "" : "Scegli una cifra, anche a occhio."),
    contatto: (v) => (emailValida(v) || telefonoValido(v) ? "" : "Scrivi un'email o un numero di telefono completo."),
  };
  const controlla = (id) => {
    const errore = regole[id](valore(id));
    el(`e-${id}`).textContent = errore;
    if (errore) el(id).setAttribute("aria-invalid", "true");
    else el(id).removeAttribute("aria-invalid");
    return !errore;
  };

  const adatto = () => {
    const uno = el("fornitori").value === "1";
    const poco = el("acquisti").value === "Meno di 3.000 €";
    el("esito").textContent = uno
      ? "Con un solo fornitore non c'è niente da confrontare. Se stai per aggiungerne un altro, scrivimi lo stesso."
      : poco
        ? "Sotto i 3.000 € al mese il risparmio di solito è piccolo. Puoi scrivermi lo stesso, te lo dico con franchezza."
        : "";
  };

  const messaggio = () =>
    [
      "Ciao, vorrei sapere se Listino Chiaro può servirmi.",
      "",
      `Negozio: ${valore("negozio")}`,
      `Cosa vendo: ${valore("vendi")}`,
      `Fornitori: ${el("fornitori").value}`,
      `Merce comprata al mese: ${el("acquisti").value}`,
      `Puoi rispondermi a: ${valore("contatto")}`,
      "",
      `Proposte future: ${el("futuro").checked ? "sì, puoi scrivermi" : "no"}`,
    ].join("\n");

  const copia = async () => {
    try {
      await navigator.clipboard.writeText(el("testo").textContent);
      el("stato").textContent = "Copiato. Ora incollalo in un messaggio.";
    } catch {
      getSelection().selectAllChildren(el("testo"));
      el("stato").textContent = "Copia non riuscita: il testo è selezionato, copialo a mano.";
    }
  };
  const collegamento = (testo, href, classe, fuori) => {
    const a = document.createElement("a");
    a.className = classe;
    a.textContent = testo;
    a.href = href;
    if (fuori) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  };

  el("f").addEventListener("input", (e) => {
    el("pronto").hidden = true;
    if (e.target.getAttribute("aria-invalid")) controlla(e.target.id);
    adatto();
  });
  el("f").addEventListener("submit", (e) => {
    e.preventDefault();
    const sbagliati = Object.keys(regole).filter((id) => !controlla(id));
    if (sbagliati.length) {
      el("pronto").hidden = true;
      el(sbagliati[0]).focus();
      return;
    }
    const testo = messaggio();
    el("testo").textContent = testo;
    el("stato").textContent = attiva ? "" : "Pagina in bozza: puoi solo copiare il testo.";
    const bottone = document.createElement("button");
    bottone.type = "button";
    bottone.className = attiva ? "btn b" : "btn";
    bottone.textContent = "Copia il messaggio";
    bottone.addEventListener("click", copia);
    const azioni = [bottone];
    if (attiva) {
      const oggetto = encodeURIComponent(`Richiesta da ${valore("negozio")}`);
      const corpo = encodeURIComponent(testo.replace(/\n/g, "\r\n"));
      azioni.unshift(collegamento("Invia per email", `mailto:${dati.email}?subject=${oggetto}&body=${corpo}`, "btn", false));
      if (/^[\w.]{1,30}$/.test(dati.instagram || "")) azioni.push(collegamento("Apri Instagram", `https://www.instagram.com/${dati.instagram}/`, "btn b", true));
    }
    el("azioni").replaceChildren(...azioni);
    el("pronto").hidden = false;
    el("pronto").focus();
  });
})();
