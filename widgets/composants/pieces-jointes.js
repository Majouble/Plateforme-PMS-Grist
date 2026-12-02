// MAESTRO · composant « pièces jointes » pour les widgets Grist (méthode reprise de PRISME).
//
// Définit : window.PiecesJointes = { creerZone, afficher, CHAMP_LIEN }
//   creerZone(conteneur, {surChangement}) → { valeur(), occupee(), vider(), documents(liste), joindreDocument(id, nom) } :
//     choix et envoi immédiat des fichiers ; documents(liste) affiche un menu de documents déjà rangés dans Grist
//     (liste = [{id, nom, inject}], id = numéro de la pièce dans Grist), joindreDocument() en joint un sans le renvoyer.
//   afficher(conteneur, message, cleLien) : liste des pièces d'un message ; un clic sur une pièce (reçue ou jointe) la télécharge.
// Utilise : grist.docApi.getAccessToken (jeton non limité à la lecture : un jeton « lecture seule » ferait traiter
//   un propriétaire comme simple lecteur), l'API REST du document (/attachments), crypto.subtle (SHA-1).
//
// Principe :
// - Envoi : le fichier part tout de suite en POST {baseUrl}/attachments?auth={jeton}. Cet envoi passe par une autre
//   session que celle du lien personnel, et Grist refuserait de placer la pièce dans une cellule. Le widget écrit donc
//   « numéro:empreinte:nom » dans la colonne texte PJ_envoi ; la colonne PJ (formule) ne garde que les numéros dont
//   l'empreinte SHA-1 correspond au fichier enregistré par Grist. Deviner un numéro ne suffit pas.
// - Lecture : GET /attachments/<n>/download avec le jeton ET la clé du lien (&cle_=…), car le jeton ne la porte pas.
//   Si la page ne donne pas la clé, elle est lue dans la ligne « Comptes » de la personne (accès par lien).
//   Grist ne sert une pièce qu'à qui peut lire une cellule qui la cite : l'étanchéité des messages s'applique.
// - Documents de l'exercice (équipe d'animation) : la pièce est déjà dans Grist (table Documents). Le widget la
//   télécharge, calcule son empreinte et cite son numéro : rien n'est renvoyé, et aucun fichier local n'est nécessaire.
// - Sécurité : SVG, HTML, XML et JavaScript sont refusés à l'envoi. À la lecture, un clic
//   télécharge la pièce (adresse blob:, le jeton n'apparaît jamais) ; seules les images sont affichées, en vignette.
(function () {
  const CHAMP_LIEN = "cle";                         // nom de la clé de lien (?cle_=…) utilisé par les règles d'accès
  const ACCEPTES = "image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.txt,.csv,.eml,.msg,.zip";
  const REFUSES = /\.(svg|svgz|html?|xhtml|xml|js|mjs)$/i;
  const TYPES_REFUSES = /svg|html|xml|javascript/i;
  const AFFICHABLES = {jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", avif: "image/avif", bmp: "image/bmp", pdf: "application/pdf", txt: "text/plain"};
  const PHOTO_MAX_OCTETS = 1.5 * 1024 * 1024, PHOTO_MAX_PX = 2048, TAILLE_MAX = 20 * 1024 * 1024;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const extension = nom => (String(nom).match(/\.([a-z0-9]+)$/i) || [, ""])[1].toLowerCase();
  const taille = o => o < 1024 * 1024 ? Math.max(1, Math.round(o / 1024)) + " ko" : (o / 1024 / 1024).toFixed(1).replace(".", ",") + " Mo";

  let jetonCache = null;
  async function jeton() {
    if (jetonCache && jetonCache.expire > Date.now() + 30000) return jetonCache;
    const j = await grist.docApi.getAccessToken({readOnly: false});
    jetonCache = {token: j.token, baseUrl: j.baseUrl, expire: Date.now() + (j.ttlMsecs || 60000)};
    return jetonCache;
  }
  // Clé du lien personnel (?cle_=…) : le jeton du widget ne la porte pas. Quand la page ne la fournit pas
  // (feuille de route, document de l'exercice), on la lit dans la seule ligne de « Comptes » visible par la
  // personne connectée par lien. Elle ne sert qu'en second essai, si Grist a refusé la pièce sans elle.
  let clePromesse = null;
  function cleAuto() {
    if (!clePromesse) clePromesse = (async () => {
      try {
        const t = await grist.docApi.fetchTable("Comptes");
        const cles = (t.Cle || []).map(c => String(c || "").trim()).filter(Boolean);
        return cles.length === 1 ? cles[0] : "";    // plusieurs lignes visibles = propriétaire : pas besoin de clé
      } catch (e) { return ""; }
    })();
    return clePromesse;
  }
  // GET d'une pièce : d'abord tel quel, puis avec la clé du lien si Grist refuse.
  async function telecharger(id, cleLien) {
    const j = await jeton();
    const adresse = cle => `${j.baseUrl}/attachments/${id}/download?auth=${encodeURIComponent(j.token)}${cle ? `&${CHAMP_LIEN}_=${encodeURIComponent(cle)}` : ""}`;
    let r = await fetch(adresse(cleLien));
    if (!r.ok && !cleLien) { const cle = await cleAuto(); if (cle) r = await fetch(adresse(cle)); }
    return r;
  }
  async function empreinte(fichier) {
    const h = await crypto.subtle.digest("SHA-1", await fichier.arrayBuffer());
    return Array.from(new Uint8Array(h), o => o.toString(16).padStart(2, "0")).join("");
  }
  async function reduirePhoto(fichier) {          // photo de plus de 1,5 Mo : redessinée à 2 048 px au plus, JPEG 0,85
    if (!/^image\/(jpeg|png|webp)$/.test(fichier.type) || fichier.size <= PHOTO_MAX_OCTETS) return fichier;
    try {
      const img = await createImageBitmap(fichier), k = Math.min(1, PHOTO_MAX_PX / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
      return blob ? new File([blob], fichier.name.replace(/\.[^.]+$/, "") + ".jpg", {type: "image/jpeg"}) : fichier;
    } catch (e) { return fichier; }
  }
  async function envoyerFichier(fichier) {
    const j = await jeton(), fd = new FormData();
    fd.append("upload", fichier, fichier.name);
    const r = await fetch(`${j.baseUrl}/attachments?auth=${encodeURIComponent(j.token)}`, {method: "POST", body: fd, headers: {"X-Requested-With": "XMLHttpRequest"}});
    if (!r.ok) throw new Error(`envoi refusé (${r.status})`);
    const ids = await r.json(); return ids[0];
  }

  // ---------- zone d'envoi ----------
  function creerZone(conteneur, options = {}) {
    let pieces = [];                                // {nom, taille, etat: "envoi"|"ok"|"erreur", id, h, message}
    conteneur.innerHTML = `<div class="pj-zone"><div class="pj-boutons"><button type="button" class="pj-ajout">📎 Joindre des fichiers ou des photos</button>
      <select class="pj-docs" hidden aria-label="Joindre un document de l'exercice"></select></div>
      <input type="file" multiple accept="${ACCEPTES}" hidden aria-label="Choisir des fichiers"><div class="pj-liste"></div></div>`;
    const entree = conteneur.querySelector("input"), liste = conteneur.querySelector(".pj-liste"), menu = conteneur.querySelector(".pj-docs");
    let signatureDocs = "";
    const dessiner = () => {
      liste.innerHTML = pieces.map((p, i) => `<span class="pj-puce${p.etat === "erreur" ? " pj-ko" : ""}">${p.etat === "envoi" ? "⏳" : p.etat === "ok" ? "📎" : "⚠"} ${p.etat === "ok" && p.id ? `<button type="button" class="pj-nom" data-pj-ouvrir="${Number(p.id)}" data-pj-nom="${esc(p.nom)}" title="Télécharger" style="padding:0 2px;text-decoration:underline;font-weight:600;cursor:pointer">${esc(p.nom)}</button>` : esc(p.nom)} <span class="pj-taille">${p.etat === "erreur" ? esc(p.message) : taille(p.taille)}</span>
        <button type="button" data-pj-retirer="${i}" aria-label="Retirer ${esc(p.nom)}">✕</button></span>`).join("");
      options.surChangement && options.surChangement();
    };
    conteneur.querySelector(".pj-ajout").onclick = () => entree.click();
    liste.addEventListener("click", e => { const b = e.target.closest("[data-pj-retirer]"); if (b) { pieces.splice(Number(b.dataset.pjRetirer), 1); dessiner(); } });
    entree.onchange = async () => {
      const choisis = [...entree.files]; entree.value = "";
      for (const f0 of choisis) {
        const p = {nom: f0.name, taille: f0.size, etat: "envoi"}; pieces.push(p); dessiner();
        try {
          if (REFUSES.test(f0.name) || TYPES_REFUSES.test(f0.type)) throw new Error("type refusé (peut contenir du code)");
          const f = await reduirePhoto(f0);
          if (f.size > TAILLE_MAX) throw new Error("fichier trop lourd (20 Mo au plus)");
          p.nom = f.name; p.taille = f.size; p.h = await empreinte(f); p.id = await envoyerFichier(f); p.etat = "ok";
        } catch (e) { p.etat = "erreur"; p.message = e.message; }
        dessiner();
      }
    };
    async function joindreDocument(id, nom) {      // document déjà dans Grist : on cite son numéro et son empreinte
      if (pieces.some(p => p.id === id && p.etat !== "erreur")) return;
      const p = {nom: nom || `pièce ${id}`, taille: 0, etat: "envoi"}; pieces.push(p); dessiner();
      try {
        const r = await telecharger(id, "");
        if (!r.ok) throw new Error(`document inaccessible (${r.status})`);
        const brut = await r.blob(), dispo = r.headers.get("Content-Disposition") || "";
        const m = dispo.match(/filename\*=UTF-8''([^;]+)/i) || dispo.match(/filename="?([^";]+)"?/i);
        if (m) { try { p.nom = decodeURIComponent(m[1]); } catch (e) { p.nom = m[1]; } }
        if (REFUSES.test(p.nom)) throw new Error("type refusé (peut contenir du code)");
        p.taille = brut.size; p.h = await empreinte(brut); p.id = id; p.etat = "ok";
      } catch (e) { p.etat = "erreur"; p.message = e.message; }
      dessiner();
    }
    menu.onchange = () => { const o = menu.selectedOptions[0]; if (o && o.value) joindreDocument(Number(o.value), o.dataset.nom); menu.value = ""; };
    return {
      documents: docs => {                          // [{id, nom, inject}] : menu affiché seulement s'il y a des documents
        const sig = JSON.stringify(docs || []); if (sig === signatureDocs) return; signatureDocs = sig;
        menu.hidden = !(docs && docs.length);
        menu.innerHTML = `<option value="">📂 Document de l'exercice…</option>` + (docs || []).map(d =>
          `<option value="${Number(d.id)}" data-nom="${esc(d.nom)}">${d.inject ? `n°${esc(d.inject)} · ` : ""}${esc(d.nom)}</option>`).join("");
      },
      joindreDocument,
      valeur: () => pieces.filter(p => p.etat === "ok").map(p => `${p.id}:${p.h}:${encodeURIComponent(p.nom)}`).join(" "),
      occupee: () => pieces.some(p => p.etat === "envoi"),
      vider: () => { pieces = []; dessiner(); },
    };
  }

  // ---------- lecture ----------
  const cacheBlob = new Map();                      // id → Promise<{url, type}>
  function noms(envoi) {
    const m = new Map();
    for (const x of String(envoi || "").split(/\s+/)) { const [n, , nom] = x.split(":"); if (n && nom) { try { m.set(Number(n), decodeURIComponent(nom)); } catch (e) {} } }
    return m;
  }
  function idsDe(valeur) { return Array.isArray(valeur) ? valeur.filter(v => typeof v === "number") : []; }   // ["L", 1, 2] → [1, 2]
  async function charger(id, nom, cleLien) {
    if (!cacheBlob.has(id)) cacheBlob.set(id, (async () => {
      const r = await telecharger(id, cleLien);
      if (!r.ok) { cacheBlob.delete(id); throw new Error(`pièce inaccessible (${r.status})`); }
      const brut = await r.blob(), sur = AFFICHABLES[extension(nom)];
      const blob = sur ? new Blob([brut], {type: sur}) : new Blob([brut], {type: "application/octet-stream"});
      return {url: URL.createObjectURL(blob), affichable: !!sur, image: !!sur && sur.startsWith("image/")};
    })());
    return cacheBlob.get(id);
  }
  function afficher(conteneur, message, cleLien) {
    const ids = idsDe(message.PJ), n = noms(message.PJ_envoi);
    if (!ids.length) { conteneur.innerHTML = ""; return; }
    conteneur.dataset.pjCle = cleLien || "";
    conteneur.innerHTML = ids.map(id => { const nom = n.get(id) || `pièce ${id}`, img = (AFFICHABLES[extension(nom)] || "").startsWith("image/");
      return `<span class="pj-lue">${img ? `<img alt="" data-pj-vignette="${id}" hidden>` : ""}<button type="button" data-pj-ouvrir="${id}" data-pj-nom="${esc(nom)}">📎 ${esc(nom)}</button></span>`; }).join("");
    conteneur.querySelectorAll("[data-pj-vignette]").forEach(im => {
      const id = Number(im.dataset.pjVignette);
      charger(id, n.get(id) || "", cleLien).then(o => { im.src = o.url; im.hidden = false; }).catch(() => {});
    });
  }
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-pj-ouvrir]"); if (!b) return;
    const id = Number(b.dataset.pjOuvrir), nom = b.dataset.pjNom, cle = b.closest("[data-pj-cle]")?.dataset.pjCle || "";
    try {
      const o = await charger(id, nom, cle);
      // un clic télécharge toujours le fichier (02/12, demande de l'équipe d'animation)
      const a = document.createElement("a"); a.href = o.url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    } catch (err) {
      // Certaines versions de Grist ne tiennent pas compte de la clé du lien quand un widget télécharge un fichier :
      // la pièce reste alors lisible dans le tableau Grist « Pièces jointes » de la page (cellule 📎, bouton Télécharger).
      b.title = err.message + " : ouvrez la pièce depuis le tableau « Pièces jointes » de la page (clic sur le 📎 du message, puis Télécharger).";
      b.textContent = "⚠ " + nom + " : ouvrir depuis le tableau « Pièces jointes »";
    }
  });

  window.PiecesJointes = {creerZone, afficher, CHAMP_LIEN};
})();
