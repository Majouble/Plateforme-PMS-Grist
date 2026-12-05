// MAESTRO · composant « fin de l'exercice » : bandeau « Exercice terminé » et lecture seule des pages de jeu.
//
// Définit : window.Fin = { termine(), refuser() }
//   termine() → true quand la DIRANIM a cliqué « Terminer l'exercice » (colonne Parametres.Termine cochée).
//   refuser() → si l'exercice est terminé, affiche un rappel et renvoie true : la page n'écrit alors rien.
//     Chaque page l'appelle au début de sa fonction d'écriture (feuille de route, messagerie, observateur).
//   Tant que l'exercice est terminé, la classe « exercice-termine » est posée sur <body> : chaque page
//   s'en sert dans son CSS pour masquer ses boutons d'écriture.
// Utilise : grist.docApi.fetchTable("Parametres") (lecture seule ; colonnes Termine, Pause_debut, Debut, Decalage_min).
//   Les cellules joueuses ont déjà le droit de lire Parametres (heure scénario), le bandeau s'affiche donc aussi chez elles.
//   Relecture toutes les 5 secondes : la fin de l'exercice apparaît partout en quelques secondes.
(function () {
  const PERIODE_MS = 5000;
  let etat = false, bandeau = null;

  const style = document.createElement("style");
  style.textContent = `
  .fin-bandeau { position: sticky; top: 0; z-index: 30; background: #E6F4EA; color: #14532D; border-bottom: 1px solid #1E7B34;
    padding: 10px 16px; font: 700 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .fin-bandeau span { font-weight: 500; }`;
  document.head.appendChild(style);

  // heure scénario de la fin (14h00 au T0), comme l'horloge de toutes les pages MAESTRO
  const heure = (fin, debut, decalage) => { if (fin == null || debut == null) return "";
    const m = Math.floor(14 * 60 + (fin - debut) / 60 - (Number(decalage) || 0)); return Math.floor(m / 60) + "h" + String(((m % 60) + 60) % 60).padStart(2, "0"); };
  const toSec = v => v == null || v === "" ? null : typeof v === "number" ? v : Array.isArray(v) ? v[1] : Date.parse(v) / 1000;

  function afficher(termine, fin, debut, decalage) {
    etat = termine;
    document.body.classList.toggle("exercice-termine", termine);
    if (!termine) { if (bandeau) bandeau.hidden = true; return; }
    if (!bandeau) { bandeau = document.createElement("div"); bandeau.className = "fin-bandeau"; bandeau.setAttribute("role", "status"); document.body.prepend(bandeau); }
    bandeau.hidden = false;
    bandeau.innerHTML = `✓ Exercice terminé${heure(fin, debut, decalage) ? " à " + heure(fin, debut, decalage) : ""}. <span>Cette page est en lecture seule.</span>`;
  }

  async function lire() {
    try {
      const t = await grist.docApi.fetchTable("Parametres");
      const v = c => t[c] && t[c][0];
      afficher(!!v("Termine"), toSec(v("Pause_debut")), toSec(v("Debut")), v("Decalage_min"));
    } catch (e) { /* table absente ou illisible : la page reste utilisable */ }
  }

  function refuser() {
    if (!etat) return false;
    if (window.Retours) Retours.afficher("Exercice terminé : rien n'a été enregistré", "erreur");
    return true;
  }

  window.Fin = {termine: () => etat, refuser};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", lire); else lire();
  setInterval(lire, PERIODE_MS);
})();
