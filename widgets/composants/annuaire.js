// MAESTRO · composant « annuaire » : bouton « 📞 Annuaire » dans la barre du haut, qui ouvre la liste des numéros.
//
// Définit : window.Annuaire = { lignes(), numeroPour(cellule, destinataire), animateur(code) }
//   lignes() → les lignes de la table Annuaire lues au dernier chargement (celles que la personne a le droit de voir) ;
//   numeroPour(cellule, destinataire) → {nom, fonction, telephone} : le numéro le plus probable pour joindre
//     une cellule (ligne dont le nom ou la fonction ressemble au destinataire, sinon première ligne de la cellule).
//   animateur(code) : la page dit quel animateur l'utilise (ANIM 73…). Une ligne dont Visible_par cite au moins un
//     animateur n'est montrée qu'aux animateurs cités ; sans animateur cité, tous les animateurs la voient.
//     Ce tri est fait par le widget (tous les animateurs entrent avec le même accès « équipe ») : c'est un
//     filtre d'affichage, pas une règle d'accès. Les pages Direction n'appellent pas animateur() et voient tout.
// Utilise : grist.docApi.fetchTable("Annuaire") (lecture seule). Colonnes : Cellule, Nom, Fonction, Telephone, Remarque,
//   Visible_par. Ce que chacun voit est décidé par les règles d'accès de Grist (page Admin, section 4) :
//   l'équipe d'animation voit tout ; une cellule joueuse ne voit que les lignes où elle figure dans « Visible_par »
//   (les interlocuteurs simulés qui l'animent).
//
// Le bouton n'apparaît que si la table existe et contient au moins une ligne visible. Relecture toutes les minutes.
(function () {
  const PERIODE_MS = 60000;
  const NOMS = {ANIM: "Animation (interlocuteurs simulés)", ACAD: "Rectorat", "73": "DSDEN 73", "74": "DSDEN 74"};
  const ORDRE = ["ANIM", "ACAD", "73", "74"];
  let donnees = [], bouton = null, fenetre = null, monAni = "";
  const CELLULES = new Set(["ACAD", "73", "74"]);

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const celDe = c => { const x = String(c ?? "").trim().toUpperCase(); return x === "RECTORAT" ? "ACAD" : x; };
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
    const anis = r.Pour.filter(x => !CELLULES.has(x.toUpperCase()));
    return !anis.length || anis.some(x => memeCode(x, monAni));
  }
  function visibles() { return donnees.filter(visible); }
  function animateur(code) { const c = String(code || "").trim(); if (c === monAni) return; monAni = c; poserBouton(); if (fenetre && !fenetre.hidden) dessiner(); }

  function dessiner() {
    const q = norm(fenetre.querySelector("input").value);
    const vues = visibles().filter(r => !q || norm([r.Nom, r.Fonction, r.Remarque, r.Telephone, NOMS[r.Cellule] || r.Cellule].join(" ")).includes(q));
    const groupes = [...new Set([...ORDRE, ...vues.map(r => r.Cellule)])].filter(c => vues.some(r => r.Cellule === c));
    fenetre.querySelector("#annuaireListe").innerHTML = !vues.length ? `<p class="vide">Aucun numéro${q ? " pour cette recherche" : ""}.</p>`
      : groupes.map(c => `<h3>${esc(NOMS[c] || c || "Autres")}</h3>` + vues.filter(r => r.Cellule === c).map(r => `<div class="ligne-a">
          <div class="qui"><b>${esc(r.Nom || r.Fonction)}</b>${r.Nom && r.Fonction ? `<span>${esc(r.Fonction)}</span>` : ""}${r.Remarque ? `<span>${esc(r.Remarque)}</span>` : ""}</div>
          ${r.Telephone ? `<a class="num" href="tel:${esc(telLien(r.Telephone))}">${esc(r.Telephone)}</a>` : `<span class="vide">—</span>`}</div>`).join("")).join("");
  }

  function ouvrir() {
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
    fenetre.hidden = false; dessiner();
    fenetre.querySelector("input").focus();
    charger();
  }
  function fermer() { fenetre.hidden = true; }

  function numeroPour(cellule, destinataire) {
    const c = celDe(cellule), d = norm(destinataire);
    const parmi = visibles().filter(r => r.Cellule === c && r.Telephone);
    if (!parmi.length) return null;
    const proche = d && parmi.find(r => { const n = norm(r.Nom), f = norm(r.Fonction); return (n && (n.includes(d) || d.includes(n))) || (f && (f.includes(d) || d.includes(f))); });
    const r = proche || parmi[0];
    return {nom: r.Nom || r.Fonction, fonction: r.Fonction, telephone: r.Telephone, lien: telLien(r.Telephone)};
  }

  window.Annuaire = {lignes: () => visibles(), numeroPour, animateur};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", charger); else charger();
  setInterval(charger, PERIODE_MS);
})();
