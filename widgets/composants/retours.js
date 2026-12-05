// MAESTRO · composant « retours » : montrer l'effet d'un clic sur les boutons des widgets Grist.
//
// Définit : window.Retours = { afficher(texte, type) }  (type : "ok" par défaut, ou "erreur")
//   et une feuille de style ajoutée à la page (effet d'appui, bouton « en cours », bandeau de confirmation).
// Utilise : grist.docApi.applyUserActions (enveloppé, sans changer ses arguments ni son résultat).
//
// Principe :
// - Appui : tout bouton s'assombrit légèrement quand on clique dessus.
// - En cours : pendant que Grist enregistre l'action déclenchée par un clic, le bouton cliqué est atténué
//   et le curseur montre une attente. Rien n'est désactivé : le comportement du widget ne change pas.
// - Confirmation : une fois l'écriture faite, un bandeau discret en bas de page dit ce qui a été fait
//   (« ✓ Inject noté joué », « ✓ Reporté de 5 minutes »…). En cas d'échec, un bandeau rouge reste plus longtemps.
// - Seules les écritures qui suivent de près un geste de l'utilisateur (clic, envoi de formulaire, choix dans
//   une liste) donnent un bandeau. Les écritures automatiques (publication Nuée à l'heure) restent silencieuses.
//   Les boutons de navigation (onglets, filtres, ouverture d'un détail) n'écrivent rien et ne donnent aucun bandeau.
// - Le texte vient du libellé du bouton cliqué (table LIBELLES ci-dessous) ; à défaut : « ✓ Enregistré ».
(function () {
  const DELAI_GESTE_MS = 4000;     // une écriture plus tardive que ce délai après le geste n'est pas annoncée
  const DUREE_OK_MS = 2600, DUREE_ERREUR_MS = 7000;

  // Libellé du bouton (minuscules, sans symbole) → texte de confirmation.
  const LIBELLES = {
    "joué": "Inject noté joué", "joué maintenant": "Inject noté joué", "noter joué": "Inject noté joué",
    "joué par téléphone": "Inject noté joué (téléphone)", "appel passé": "Appel noté",
    "pas de réponse": "Noté : pas de réponse", "reporter +5": "Reporté de 5 minutes",
    "annuler": "Inject annulé", "rétablir": "Rétabli", "rétablir (non joué)": "Inject rétabli (non joué)",
    "remettre en réserve": "Inject remis en réserve", "jouer maintenant": "Inject programmé maintenant",
    "enregistrer": "Note enregistrée", "enregistrer la note": "Note enregistrée",
    "publier maintenant": "Post publié sur le fil", "publier": "Post publié sur le fil",
    "publier le commentaire": "Commentaire publié", "enregistrer le commentaire": "Commentaire enregistré",
    "retenir": "Post retenu", "dépublier": "Post retiré du fil",
    "envoyer": "Message envoyé", "répondre": "Réponse envoyée",
    "classer sans répondre": "Message classé", "marquer traité sans répondre": "Message classé",
    "lu": "Marqué comme lu", "ajouter": "Ajouté", "tenue": "Échéance tenue",
    "pause générale": "Exercice en pause", "pause": "Exercice en pause", "reprendre": "Exercice repris",
    "nuée : auto": "Nuée : publication manuelle", "nuée : manuel": "Nuée : publication automatique",
    "auto": "Publication basculée", "−5": "Horloge scénario reculée de 5 min", "−1": "Horloge scénario reculée de 1 min",
    "+1": "Horloge scénario avancée de 1 min", "+5": "Horloge scénario avancée de 5 min",
    "remise à zéro": "Filage remis à zéro", "tout remettre à zéro ? confirmer": "Filage remis à zéro",
    "t0 = maintenant": "Début de l'exercice fixé à maintenant",
    "mail": "Moyen : mail", "téléphone": "Moyen : téléphone",
    "nouveau lien": "Nouveau lien créé (l'ancien ne marche plus)", "✕": "Supprimé",
    "appliquer l'import": "Import terminé", "créer les règles manquantes": "Règles d'accès créées",
    "créer les pages cochées": "Pages créées", "installer ce qui manque": "Installation terminée",
    "oui, tout supprimer": "Messagerie vidée",
    "terminer et archiver": "Exercice terminé et archivé", "rouvrir l'exercice": "Exercice rouvert",
    "remettre à zéro": "Filage remis à zéro", "c'était un essai : remettre à zéro sans archiver": "Filage remis à zéro",
    "efficace": "Efficacité notée", "atteint": "Efficacité notée", "partiel": "Efficacité notée", "sans effet": "Efficacité notée",
    "épingler au dossier": "Moment épinglé au dossier", "retirer": "Retiré du dossier"
  };
  // Éléments de navigation : ils n'écrivent rien, on ne leur attribue aucune écriture.
  const NAVIGATION = '[role="tab"],[data-vue],[data-fcel],[data-finj],[data-filtre],[data-fsrc],[data-onglet],[data-hcel],'
    + '[data-fermer],[data-sel],[data-ouvrir],[data-pj-ouvrir],[data-pj-retirer],.pj-ajout,[data-prochain],[data-fil],[data-prep],[data-copier],'
    + '[data-act="prochain"],[data-act="utiliser"],[data-act="origine"],#son,summary,'
    + '#btnFin,#btnT0,[data-fin="annuler"],[data-fin="demander"],[data-onglet-bilan],[data-curseur],[data-point],[data-imprimer],[data-exporter]';

  // --- Style ------------------------------------------------------------------------------------------
  const css = `
  button { transition: filter .1s, box-shadow .1s, opacity .15s; }
  button:active:not(:disabled) { filter: brightness(.88); box-shadow: inset 0 2px 4px rgba(0,0,0,.18); }
  /* en cours d'enregistrement : bouton bleu clair */
  .retour-encours { background: #EAF1FB !important; border-color: #2346A0 !important; color: #2346A0 !important; cursor: progress !important; }
  /* état de l'inject porté par le bouton correspondant (pages Direction, Animateur, Feuille de route) */
  button.etat-joue, .etat-joue { background: #E6F4EA; border: 1px solid #1E7B34; color: #14532D; font-weight: 700; }
  button.etat-sansrep, .etat-sansrep { background: #FDECEC; border: 1px solid #C8102E; color: #8E0C21; font-weight: 700; }
  button.etat-annule, .etat-annule { background: #ECEEF1; border: 1px solid #8A919C; color: #3D434D; font-weight: 700; }
  button.etat-reporte, .etat-reporte { background: #FDF1E6; border: 1px solid #E07B00; color: #A85A00; font-weight: 700; }
  .etat-pastille { display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 8px; }
  #retourBandeau { position: fixed; left: 50%; bottom: 18px; transform: translate(-50%, 12px); z-index: 9999;
    max-width: min(560px, calc(100% - 24px)); padding: 10px 16px; border-radius: 10px; background: #15181E; color: #fff;
    font: 600 15px/1.35 system-ui, sans-serif; box-shadow: 0 6px 20px rgba(0,0,0,.22); opacity: 0; pointer-events: none;
    transition: opacity .18s, transform .18s; display: flex; gap: 12px; align-items: center; }
  #retourBandeau.visible { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }
  #retourBandeau.erreur { background: #B3261E; }
  #retourBandeau button { all: unset; cursor: pointer; font-weight: 700; opacity: .8; padding: 0 2px; }`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // --- Bandeau ----------------------------------------------------------------------------------------
  let bandeau = null, minuteur = null;
  function afficher(texte, type) {
    if (!bandeau) {
      bandeau = document.createElement("div");
      bandeau.id = "retourBandeau";
      bandeau.setAttribute("role", "status");
      bandeau.setAttribute("aria-live", "polite");
      document.body.appendChild(bandeau);
    }
    bandeau.textContent = "";
    const t = document.createElement("span");
    t.textContent = texte;
    const fermer = document.createElement("button");
    fermer.textContent = "✕";
    fermer.setAttribute("aria-label", "Fermer");
    fermer.onclick = () => bandeau.classList.remove("visible");
    bandeau.append(t, fermer);
    bandeau.className = "visible" + (type === "erreur" ? " erreur" : "");
    clearTimeout(minuteur);
    minuteur = setTimeout(() => bandeau.classList.remove("visible"), type === "erreur" ? DUREE_ERREUR_MS : DUREE_OK_MS);
  }

  // --- Geste de l'utilisateur -------------------------------------------------------------------------
  let geste = null;   // {el, quand, texte}
  const normaliser = s => String(s || "").replace(/[✉📞✎▶⏸]/gu, "").replace(/\s+/g, " ").trim().toLowerCase();
  function texteDe(el) {
    if (el.tagName === "SELECT") return "Message rattaché à l'inject";
    if (el.matches(".los")) return "Échéance mise à jour";
    if (el.dataset && el.dataset.retour) return el.dataset.retour;      // texte de confirmation donné par la page
    const cle = normaliser(el.textContent);
    return LIBELLES[cle] || LIBELLES[normaliser(el.getAttribute("aria-label"))] || "Enregistré";
  }
  function noter(el) {
    if (!el || el.closest("#retourBandeau") || el.matches(NAVIGATION) || el.closest(NAVIGATION)) { geste = null; return; }
    geste = {el, quand: Date.now(), texte: texteDe(el)};   // libellé lu AVANT que le widget ne le change
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b && !(b.type === "submit" && b.form)) noter(b);   // les boutons d'envoi passent par « submit »
  }, true);
  document.addEventListener("submit", e => noter(e.submitter || e.target.querySelector('[type="submit"]')), true);
  // seule la liste « rattacher à un inject » écrit ; les autres listes (choix d'animateur…) ne font qu'afficher
  document.addEventListener("change", e => { if (e.target.matches("select[data-rattacher]")) noter(e.target); }, true);

  // --- Enveloppe des écritures ------------------------------------------------------------------------
  // Plusieurs écritures pour un même geste (ex. remise à zéro) donnent un seul bandeau, à la fin.
  let enCours = 0, annonce = null;
  function brancher() {
    const api = window.grist && grist.docApi;
    if (!api || api.__retours) return;
    const origine = api.applyUserActions;
    if (typeof origine !== "function") return;
    api.applyUserActions = function (...args) {
      const g = geste && Date.now() - geste.quand < DELAI_GESTE_MS ? geste : null;
      const p = origine.apply(api, args);
      if (!g) return p;
      enCours++;
      clearTimeout(annonce);
      g.el.classList.add("retour-encours");
      const fin = echec => {
        enCours--;
        if (echec) g.echec = echec;
        if (enCours > 0) return;
        g.el.classList.remove("retour-encours");
        // petite attente : si le même geste enchaîne une autre écriture, un seul bandeau à la fin
        annonce = setTimeout(() => {
          if (g.echec) afficher("Échec : action non enregistrée. " + (g.echec.message || ""), "erreur");
          else afficher("✓ " + g.texte);
          if (geste === g) geste = null;
        }, 300);
      };
      return p.then(r => { fin(null); return r; }, e => { fin(e || new Error("")); throw e; });
    };
    api.__retours = true;
  }
  brancher();
  window.Retours = {afficher};
})();
