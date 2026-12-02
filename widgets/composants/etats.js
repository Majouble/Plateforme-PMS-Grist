// MAESTRO · composant « états » : code couleur commun des états d'inject (option C validée le 02/12 : couleur + symbole).
//
// Définit : window.Etats = { COULEURS, SYMBOLES, point(etat) }
//   point(etat) → style CSS d'un point de frise ; SYMBOLES[etat] → symbole affiché dans le point et le badge.
//   Une feuille de style qui harmonise les badges d'état de toutes les pages (Direction, Direction v2,
//   Animateur, Feuille de route). Elle s'applique par-dessus le style propre de chaque page (!important).
// Utilise : rien (ni Grist ni réseau).
//
// États : avenir (bleu, cerclé), alancer (orange ▶), retard (rouge !), joue (vert ✓), sansrep (cerclé rouge ?),
//         annule (gris ×). Les noms de classes de la feuille de route (venir, jouer) sont traités comme avenir, alancer.
(function () {
  const COULEURS = {
    avenir:  {fond: "#EBF4FF", texte: "#1E4E8C", bord: "#2B6CB0"},
    alancer: {fond: "#E07B00", texte: "#FFFFFF", bord: "#E07B00"},
    retard:  {fond: "#C8102E", texte: "#FFFFFF", bord: "#C8102E"},
    joue:    {fond: "#E6F4EA", texte: "#14532D", bord: "#1E7B34"},
    sansrep: {fond: "#FDECEC", texte: "#8E0C21", bord: "#C8102E"},
    annule:  {fond: "#F1F2F4", texte: "#6B7280", bord: "#C5CAD3"}
  };
  const SYMBOLES = {avenir: "", alancer: "▶", retard: "!", joue: "✓", sansrep: "?", annule: "×"};
  // style d'un point de frise : plein pour ce qui demande ou a demandé une action, cerclé sinon
  function point(etat) {
    return {
      avenir:  "background:#fff;border-color:#2B6CB0;color:#2B6CB0",
      alancer: "background:#E07B00;border-color:#E07B00;color:#fff;box-shadow:0 0 0 3px #FFE2BD",
      retard:  "background:#C8102E;border-color:#C8102E;color:#fff;box-shadow:0 0 0 3px #F6C9D0",
      joue:    "background:#1E7B34;border-color:#1E7B34;color:#fff",
      sansrep: "background:#fff;border-color:#C8102E;color:#C8102E",
      annule:  "background:#E5E7EB;border-color:#C5CAD3;color:#6B7280"
    }[etat] || "background:#fff;border-color:#C5CAD3";
  }

  // --- badges d'état : même aspect partout -------------------------------------------------------------
  const badge = (selecteurs, e, symbole) => `${selecteurs} { background:${COULEURS[e].fond} !important; color:${COULEURS[e].texte} !important;
    border:1px solid ${COULEURS[e].bord} !important; padding:1px 8px !important; border-radius:999px !important; text-decoration:none !important; font-weight:800 !important; }
  ${symbole ? `${selecteurs.split(",").map(s => s.trim() + "::before").join(", ")} { content:"${symbole} "; }` : ""}`;
  const css = [
    badge(".st-avenir, .st.venir", "avenir", "○"),
    badge(".st-alancer, .st.jouer", "alancer", "▶"),
    badge(".st-retard, .st.retard", "retard", "!"),
    badge(".st-joue, .st.joue", "joue", "✓"),
    badge(".st-sansrep", "sansrep", "?"),
    badge(".st-annule, .st.annule", "annule", "×"),
    `.st.repondre::before { content:"✉ "; }`,
    // points de frise : un peu plus grands pour porter le symbole
    `.point:not(.grand) { width:18px !important; height:18px !important; margin:-9px 0 0 -9px !important; display:flex; align-items:center; justify-content:center;
      font:900 10px/1 system-ui, sans-serif; }`,
    `.legende i { width:16px !important; height:16px !important; display:inline-flex !important; align-items:center; justify-content:center;
      font:900 9px/1 system-ui, sans-serif; font-style:normal; }`,
    // lignes du tableau de la page Direction v2
    `table.injects tr.t-alancer td:first-child { box-shadow:inset 3px 0 0 #E07B00 !important; }`,
    `table.injects tr.t-joue td:first-child { box-shadow:inset 3px 0 0 #1E7B34 !important; }`
  ].join("\n");
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  window.Etats = {COULEURS, SYMBOLES, point};
})();
