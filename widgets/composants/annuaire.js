// MAESTRO · composant « annuaire » : bouton « 📞 Annuaire » dans la barre du haut, qui ouvre la liste des numéros.
//
// Définit : window.Annuaire = { lignes(), numeroPour(cellule, destinataire), animateur(code) }
//   lignes() → les lignes de la table Annuaire lues au dernier chargement (celles que la personne a le droit de voir) ;
//   numeroPour(cellule, destinataire) → {nom, fonction, telephone} si l'intitulé du destinataire désigne clairement
//     une ligne de la cellule (même nom ou même fonction, ou nom contenu mot pour mot), sinon null.
//   Un élément portant data-annuaire="texte" ouvre l'annuaire, la recherche préremplie avec ce texte.
//   Après chaque lecture de la table, l'événement « annuaire-charge » est émis sur document.
//   animateur(code) : la page dit quel animateur l'utilise (ANIM 73…). Une ligne dont Visible_par cite au moins un
//     animateur n'est montrée qu'aux animateurs cités ; sans animateur cité, tous les animateurs la voient.
//     Ce tri est fait par le widget (tous les animateurs entrent avec le même accès « équipe ») : c'est un
//     filtre d'affichage, pas une règle d'accès. Les pages Direction n'appellent pas animateur() et voient tout.
// Utilise : grist.docApi.fetchTable("Annuaire") (lecture seule) ; composants/cellules.js s'il est chargé avant
//   (noms des cellules du scénario : ordre des groupes, distinction cellule / animateur dans Visible_par). Colonnes : Cellule, Nom, Fonction, Telephone, Remarque,
//   Visible_par. Ce que chacun voit est décidé par les règles d'accès de Grist (page Admin, section 4) :
//   l'équipe d'animation voit tout ; une cellule joueuse ne voit que les lignes où elle figure dans « Visible_par »
//   (les interlocuteurs simulés qui l'animent).
//
// Le bouton n'apparaît que si la table existe et contient au moins une ligne visible. Relecture toutes les minutes.
(function () {
  const PERIODE_MS = 60000;
  let donnees = [], bouton = null, fenetre = null, monAni = "";
  // cellules du scénario (composants/cellules.js) ; sans ce composant, toute valeur est prise telle quelle
  const cellules = () => window.Cellules ? Cellules.liste() : [];
  const estCellule = x => { if (!window.Cellules) return false; const c = Cellules.de(x); return !!c && c !== "TOUS" && c !== "ANIM"; };
  const titre = c => c === "ANIM" ? "Animation (interlocuteurs simulés)" : c;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  // cellule d'une ligne : nom du scénario tel qu'écrit dans le kit, ou « ANIM »
  const celDe = c => { const x = String(c ?? "").trim(); if (!window.Cellules) return x.toUpperCase() === "ANIM" ? "ANIM" : x;
    const d = Cellules.de(x); return d && d !== "TOUS" ? d : x; };
  const telLien = t => String(t ?? "").replace(/[^\d+]/g, "");

  const style = document.createElement("style");
  style.textContent = `
  .annuaire-btn { font-weight: 700; }
  #annuaireFond { position: fixed; inset: 0; background: rgba(21,24,30,.38); z-index: 9000; display: flex; align-items: flex-start; justify-content: center; padding: 6vh 12px; }
  #annuaireFond[hidden] { display: none; }
  #annuaireBoite { background: #fff; border-radius: 12px; width: min(680px, 100%); max-height: 86vh; display: flex; flex-direction: column;
    box-shadow: 0 12px 40px rgba(0,0,0,.25); font: 15px/1.4 system-ui, sans-serif; color: #15181E; }
  #annuaireBoite .tete { display: flex; gap: 10px; align-items: center; padding: 14px 16px 10px; border-bottom: 1px solid #E3E6EB; }
  #annuaireBoite .tete b { font-size: 18px; }
  #annuaireBoite input[type=search] { flex: 1; font-size: 16px; padding: 8px 10px; border: 1px solid #C5CAD3; border-radius: 8px; }
  #annuaireListe { overflow: auto; padding: 6px 16px 16px; }
  #annuaireListe h3 { font-size: 12.5px; text-transform: uppercase; letter-spacing: .05em; color: #5F6672; margin: 14px 0 4px; }
  #annuaireListe .ligne-a { display: flex; gap: 12px; align-items: center; padding: 8px 0; border-bottom: 1px solid #F0F2F5; }
  #annuaireListe .qui { flex: 1; min-width: 0; }
  #annuaireListe .qui span { display: block; color: #5F6672; font-size: 13.5px; }
  #annuaireListe .num { font: 800 18px/1.2 ui-monospace, Menlo, Consolas, monospace; color: #0A5F54; text-decoration: none; white-space: nowrap; }
  #annuaireListe .vide { color: #5F6672; padding: 16px 0; }`;
  document.head.appendChild(style);

  async function charger() {
    try {
      const t = await grist.docApi.fetchTable("Annuaire");
      donnees = (t.id || []).map((id, i) => ({id, Cellule: celDe(t.Cellule && t.Cellule[i]), Nom: (t.Nom || [])[i], Fonction: (t.Fonction || [])[i],
        Telephone: (t.Telephone || [])[i], Remarque: (t.Remarque || [])[i],
        Pour: (Array.isArray((t.Visible_par || [])[i]) ? t.Visible_par[i].slice(1) : []).map(x => String(x).trim())})).filter(r => r.Nom || r.Fonction || r.Telephone);
    } catch (e) { donnees = []; }
    poserBouton();
    if (fenetre && !fenetre.hidden) dessiner();
    // prévient la page (la feuille de route affiche les numéros sur ses cartes)
    document.dispatchEvent(new CustomEvent("annuaire-charge"));
  }

  function poserBouton() {
    const barre = document.querySelector(".barre");
    if (!barre) return;
    if (!bouton) {
      bouton = document.createElement("button");
      bouton.type = "button"; bouton.className = "annuaire-btn"; bouton.textContent = "📞 Annuaire";
      bouton.setAttribute("data-ouvrir", "annuaire");          // navigation : aucun bandeau de confirmation
      bouton.onclick = ouvrir;
      barre.appendChild(bouton);
    }
    bouton.hidden = !visibles().length;
  }

  // filtre d'affichage par animateur (voir en tête) ; les cellules joueuses sont déjà filtrées par Grist
  const memeCode = (a, b) => norm(a) === norm(b);
  function visible(r) {
    if (!monAni) return true;
    const anis = r.Pour.filter(x => !estCellule(x));
    return !anis.length || anis.some(x => memeCode(x, monAni));
  }
  function visibles() { return donnees.filter(visible); }
  function animateur(code) { const c = String(code || "").trim(); if (c === monAni) return; monAni = c; poserBouton(); if (fenetre && !fenetre.hidden) dessiner(); }

  function dessiner() {
    const q = norm(fenetre.querySelector("input").value);
    const vues = visibles().filter(r => !q || norm([r.Nom, r.Fonction, r.Remarque, r.Telephone, titre(r.Cellule)].join(" ")).includes(q));
    const groupes = [...new Set(["ANIM", ...cellules(), ...vues.map(r => r.Cellule)])].filter(c => vues.some(r => r.Cellule === c));
    fenetre.querySelector("#annuaireListe").innerHTML = !vues.length ? `<p class="vide">Aucun numéro${q ? " pour cette recherche" : ""}.</p>`
      : groupes.map(c => `<h3>${esc(titre(c) || "Autres")}</h3>` + vues.filter(r => r.Cellule === c).map(r => `<div class="ligne-a">
          <div class="qui"><b>${esc(r.Nom || r.Fonction)}</b>${r.Nom && r.Fonction ? `<span>${esc(r.Fonction)}</span>` : ""}${r.Remarque ? `<span>${esc(r.Remarque)}</span>` : ""}</div>
          ${r.Telephone ? `<a class="num" href="tel:${esc(telLien(r.Telephone))}">${esc(r.Telephone)}</a>` : `<span class="vide">—</span>`}</div>`).join("")).join("");
  }

  function ouvrir(recherche) {
    if (!fenetre) {
      fenetre = document.createElement("div");
      fenetre.id = "annuaireFond"; fenetre.hidden = true;
      fenetre.innerHTML = `<div id="annuaireBoite" role="dialog" aria-modal="true" aria-label="Annuaire téléphonique">
        <div class="tete"><b>📞 Annuaire</b><input type="search" placeholder="Rechercher un nom, une fonction, une cellule…" aria-label="Rechercher dans l'annuaire">
        <button type="button" data-fermer="annuaire" aria-label="Fermer">✕</button></div><div id="annuaireListe"></div></div>`;
      document.body.appendChild(fenetre);
      fenetre.querySelector("input").oninput = dessiner;
      fenetre.addEventListener("click", e => { if (e.target === fenetre || e.target.closest("[data-fermer=annuaire]")) fermer(); });
      document.addEventListener("keydown", e => { if (e.key === "Escape" && !fenetre.hidden) fermer(); });
    }
    fenetre.querySelector("input").value = typeof recherche === "string" ? recherche : "";
    fenetre.hidden = false; dessiner();
    fenetre.querySelector("input").focus();
    charger();
  }
  function fermer() { fenetre.hidden = true; }

  // Numéro à afficher sur une carte d'inject. On ne propose un numéro que si l'intitulé du destinataire
  // désigne clairement une ligne de l'annuaire ; sinon, rien (la carte propose d'ouvrir l'annuaire).
  // 1.5.7 : avant, « A-DASEN 74 » trouvait la ligne « DASEN » (simple inclusion) et, faute de correspondance,
  // la première ligne de la cellule était affichée sans le dire : un numéro faux présenté comme sûr.
  // mots qui désignent la cellule plutôt que la personne : retirés de l'intitulé avant la comparaison
  const motsCellule = () => new Set(["dsden", "rectorat", ...cellules().flatMap(c => norm(c).split(" "))]);
  const SIGLES = [[/\bsecretariat general\b/g, "sg"], [/\bdir(ecteur|ectrice)? (de )?cab(inet)?\b/g, "dircab"],
                  [/\bdirecteur adjoint de cabinet\b/g, "dircab adj"], [/\bcommunication\b/g, "dircom"]];
  const intitule = s => { let t = norm(s); SIGLES.forEach(([re, sigle]) => { t = t.replace(re, sigle); });
    const mots = motsCellule();
    return t.replace(/\bdir cab\b/g, "dircab").split(" ").filter(m => m && !mots.has(m)).join(" "); };
  const contientMots = (texte, mots) => !!mots && (" " + texte + " ").includes(" " + mots + " ");
  function numeroPour(cellule, destinataire) {
    const c = celDe(cellule), d = intitule(destinataire);
    if (!d) return null;
    const parmi = visibles().filter(r => norm(r.Cellule) === norm(c) && r.Telephone);
    // 1. intitulé identique au nom ou à la fonction ; 2. nom ou fonction contenu mot pour mot, le plus long l'emporte
    const exact = parmi.find(r => intitule(r.Nom) === d) || parmi.find(r => intitule(r.Fonction) === d);
    const proches = parmi.map(r => ({r, l: Math.max(contientMots(d, intitule(r.Nom)) ? intitule(r.Nom).length : 0,
                                                     contientMots(d, intitule(r.Fonction)) ? intitule(r.Fonction).length : 0)}))
      .filter(x => x.l > 0).sort((a, b) => b.l - a.l);
    const r = exact || (proches[0] && proches[0].r);
    if (!r) return null;
    return {nom: r.Nom || r.Fonction, fonction: r.Fonction, telephone: r.Telephone, lien: telLien(r.Telephone)};
  }

  document.addEventListener("click", e => { const b = e.target.closest("[data-annuaire]"); if (b) { e.preventDefault(); ouvrir(b.dataset.annuaire); } });
  window.Annuaire = {lignes: () => visibles(), numeroPour, animateur, ouvrir};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", charger); else charger();
  setInterval(charger, PERIODE_MS);
})();
