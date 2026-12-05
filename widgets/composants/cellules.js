// MAESTRO · composant « cellules et animateurs » : la liste des cellules joueuses et des animateurs du scénario.
//
// Définit : window.Cellules = {
//   charger({parametres, injects, autres})  → établit les listes, à appeler à chaque lecture des données.
//       parametres : la ligne de Parametres (colonnes Cellules, Animateurs, Direction écrites par la page Admin à l'import) ;
//       injects    : les lignes de la table Injects quand la page peut les lire (équipe d'animation) ;
//       autres     : noms de cellules vus ailleurs (sa propre cellule, l'annuaire…), pour une cellule joueuse.
//   liste()            → noms des cellules joueuses, dans l'ordre d'affichage
//   de(valeur)         → nom de cellule tel qu'il est écrit dans le kit, ou "TOUS" (vide, « Tous », « Toutes cellules »),
//                        ou "ANIM" (rôles joués par l'animation), ou "" si le nom n'est pas une cellule connue
//   meme(a, b)         → true si a et b désignent la même cellule (ou le même animateur)
//   nom(c)             → libellé affiché (« Toutes » pour TOUS, « Animation » pour ANIM)
//   classe(c)          → classe CSS de l'étiquette de la cellule (« cel-0 »… ; couleurs posées par ce composant)
//   couleur(c)         → {fond, texte, vive} : couleurs de la cellule (claire, foncée, franche)
//   animateurs()       → noms des animateurs (la direction d'animation en tête)
//   direction()        → nom de la direction d'animation, ou ""
//   suivies(ani)       → cellules suivies par un animateur : celles de ses injects (toutes s'il a un inject « TOUS »)
//   role(ani, annuaire)→ texte du rôle : colonne Fonction de la ligne ANIM de l'annuaire dont le Nom est l'animateur
//   cle(texte)         → forme de comparaison : sans majuscules, sans accents, espaces en trop retirés
// }
// Utilise : rien (ni Grist ni réseau) : chaque page lui passe ce qu'elle a lu.
//
// Principe (décidé le 05/12/2026) : le kit n'a pas de liste à tenir. Les cellules sont les valeurs de la colonne
// Cellule des Injects, les animateurs celles de la colonne Animateur. Le nom écrit dans le kit sert à la fois
// d'identifiant et de libellé ; majuscules, accents et espaces en trop ne comptent pas. Codes réservés : TOUS, ANIM.
// La direction d'animation est indiquée dans Parametres.Direction, sinon c'est l'animateur des injects « Réserve ».
(function () {
  const cle = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
  const TOUS = new Set(["", "TOUS", "TOUTES", "TOUTES CELLULES", "TOUTES LES CELLULES"]);
  const RESERVES = new Set([...TOUS, "ANIM", "ANIMATION"]);
  // couleurs des étiquettes, attribuées dans l'ordre de la liste : fond clair, texte foncé, couleur franche
  const PALETTE = [
    ["#E7ECF8", "#1B3A8A", "#2346A0"], ["#E0F1EE", "#0A5F54", "#0F7B6C"], ["#F1E8F8", "#6A3699", "#8A4FBF"],
    ["#FDEEE3", "#9A3412", "#C2410C"], ["#E8F3E1", "#3F6212", "#4D7C0F"], ["#FCE7F3", "#9D174D", "#BE185D"],
    ["#E0F2FE", "#075985", "#0369A1"], ["#F5EBDD", "#78350F", "#92400E"]];
  const GRIS = ["#ECEEF1", "#434955", "#5B6270"], ROUGE = ["#FDECEE", "#8E0C21", "#C8102E"];

  let cellules = [], animateurs = [], direction = "", suivi = new Map();
  const liste = s => String(s ?? "").split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
  const ajouter = (tab, nom) => { const n = String(nom ?? "").trim(); if (n && !tab.some(x => cle(x) === cle(n))) tab.push(n); };
  const trier = tab => tab.sort((a, b) => a.localeCompare(b, "fr", {numeric: true, sensitivity: "base"}));

  function charger({parametres, injects, autres} = {}) {
    const p = parametres || {}, inj = injects || [];
    const cel = [], ani = [];
    liste(p.Cellules).forEach(n => ajouter(cel, n));
    const deInjects = [];
    inj.forEach(r => { const c = String(r.Cellule ?? "").trim(); if (!RESERVES.has(cle(c))) ajouter(deInjects, c); });
    trier(deInjects).forEach(n => ajouter(cel, n));
    (autres || []).forEach(n => { if (!RESERVES.has(cle(n))) ajouter(cel, n); });
    cellules = cel;
    liste(p.Animateurs).forEach(n => ajouter(ani, n));
    const aniInj = [];
    inj.forEach(r => ajouter(aniInj, r.Animateur));
    trier(aniInj).forEach(n => ajouter(ani, n));
    // direction : Parametres.Direction, sinon l'animateur qui porte le plus d'injects « Réserve »
    let dir = String(p.Direction ?? "").trim();
    if (!dir) {
      const n = new Map();
      inj.filter(r => cle(r.Statut).startsWith("RESERVE")).forEach(r => { const a = cle(r.Animateur); if (a) n.set(a, (n.get(a) || 0) + 1); });
      const max = [...n.entries()].sort((a, b) => b[1] - a[1])[0];
      dir = max ? ani.find(a => cle(a) === max[0]) || "" : "";
    }
    direction = dir ? (ani.find(a => cle(a) === cle(dir)) || dir) : "";
    if (direction) { ajouter(ani, direction); animateurs = [direction, ...ani.filter(a => cle(a) !== cle(direction))]; }
    else animateurs = ani;
    suivi = new Map();
    inj.forEach(r => {
      const a = cle(r.Animateur); if (!a) return;
      if (!suivi.has(a)) suivi.set(a, new Set());
      const c = de(r.Cellule);
      if (c === "TOUS") cellules.forEach(x => suivi.get(a).add(x)); else if (c && c !== "ANIM") suivi.get(a).add(c);
    });
    poserStyle();
  }
  function de(v) {
    const k = cle(v);
    if (TOUS.has(k)) return "TOUS";
    if (k === "ANIM" || k === "ANIMATION") return "ANIM";
    return cellules.find(c => cle(c) === k) || "";
  }
  const meme = (a, b) => cle(a) === cle(b);
  const nom = c => c === "TOUS" ? "Toutes" : c === "ANIM" ? "Animation" : String(c ?? "");
  const rang = c => cellules.findIndex(x => cle(x) === cle(c));
  const couleur = c => { const t = c === "ANIM" ? ROUGE : rang(c) < 0 ? GRIS : PALETTE[rang(c) % PALETTE.length]; return {fond: t[0], texte: t[1], vive: t[2]}; };
  const classe = c => c === "ANIM" ? "cel-anim" : rang(c) < 0 ? "cel-tous" : "cel-" + (rang(c) % PALETTE.length);
  const suivies = ani => cellules.filter(c => (suivi.get(cle(ani)) || new Set()).has(c));
  function role(ani, annuaire) {
    const l = (annuaire || []).find(x => cle(x.Cellule) === "ANIM" && cle(x.Nom) === cle(ani));
    return l ? String(l.Fonction || "").trim() : "";
  }

  // feuille de style des étiquettes : .cel-0 … .cel-7, .cel-tous, .cel-anim ; .vive = couleur franche, texte blanc
  let style = null;
  function poserStyle() {
    if (style || !document.head) return;
    style = document.createElement("style");
    style.textContent = PALETTE.map((t, i) => `.cel-${i} { background:${t[0]}; color:${t[1]}; } .cel-${i}.vive { background:${t[1]}; color:#fff; }`).join("\n")
      + `\n.cel-tous { background:${GRIS[0]}; color:${GRIS[1]}; } .cel-tous.vive { background:${GRIS[1]}; color:#fff; }`
      + `\n.cel-anim { background:${ROUGE[0]}; color:${ROUGE[1]}; } .cel-anim.vive { background:${ROUGE[1]}; color:#fff; }`;
    document.head.appendChild(style);
  }

  poserStyle();
  window.Cellules = {charger, liste: () => cellules.slice(), de, meme, nom, classe, couleur,
    animateurs: () => animateurs.slice(), direction: () => direction, suivies, role, cle};
})();
