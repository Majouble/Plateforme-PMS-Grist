// MAESTRO · composant « en-tête » : nom développé de l'outil et numéro de version, en haut de chaque page.
//
// Définit : window.MAESTRO_VERSION (texte), et une petite ligne grise ajoutée en tête de la barre « .barre » :
//   « MAESTRO · Module d'Animation des Exercices, de Synchronisation, de Timing et de Régulation Opérationnelle · version … ».
// Utilise : rien (ni Grist ni réseau). Si la page n'a pas de « .barre », le composant ne fait rien.
//
// Numéro de version : à incrémenter à chaque mise à jour publiée (majeure.mineure.correctif, puis date de publication).
(function () {
  const VERSION = "1.0.1 (02/12/2026)";
  const NOM = "Module d'Animation des Exercices, de Synchronisation, de Timing et de Régulation Opérationnelle";
  window.MAESTRO_VERSION = VERSION;

  const style = document.createElement("style");
  style.textContent = `.maestro-ligne { flex: 0 0 100%; order: -1; font: 500 11.5px/1.3 system-ui, sans-serif; color: #6B7280;
    letter-spacing: .01em; margin-bottom: -4px; } .maestro-ligne b { color: #15181E; letter-spacing: .04em; }`;
  document.head.appendChild(style);

  function poser() {
    const barre = document.querySelector(".barre");
    if (!barre || barre.querySelector(".maestro-ligne")) return;
    const ligne = document.createElement("div");
    ligne.className = "maestro-ligne";
    const b = document.createElement("b");
    b.textContent = "MAESTRO";
    ligne.append(b, " · " + NOM + " · version " + VERSION);
    barre.prepend(ligne);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poser);
  else poser();
})();
