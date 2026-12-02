// MAESTRO · composant « son » : petit carillon quand un nouveau message arrive.
//
// Définit : window.Son = { surveiller(ids, cle), jouer() }
//   surveiller(ids) : la page donne, à chaque rafraîchissement, la liste des numéros des messages reçus.
//     Le premier appel sert de point de départ (aucun son) ; ensuite, tout numéro nouveau fait sonner, une fois.
//     cle (facultatif) : si elle change (autre animateur choisi), la liste repart de zéro, sans son.
//   jouer() : fait entendre le carillon (bouton d'essai).
//   Un bouton « 🔔 Son » dans la barre du haut permet de couper ou remettre le son (choix gardé sur le poste).
// Utilise : Web Audio (son synthétisé dans le navigateur : aucun fichier, aucun réseau), localStorage.
//
// Les navigateurs bloquent le son tant qu'on n'a pas cliqué au moins une fois dans la page. Tant que c'est le cas,
// le bouton devient orange : « 🔔 Cliquer pour activer le son ». Un clic n'importe où dans la page suffit.
(function () {
  const CLE = "maestro-son";                       // "0" = son coupé sur ce poste
  const ECART_MIN_MS = 2000;                       // pas deux carillons à moins de 2 s
  let actif = true, ctx = null, bouton = null, vus = null, dernier = 0;
  try { actif = localStorage.getItem(CLE) !== "0"; } catch (e) {}

  const style = document.createElement("style");
  style.textContent = `.son-btn { font-weight: 700; } .son-btn.bloque { background: #FDF1E6 !important; border-color: #E07B00 !important; color: #A85A00 !important; }
  .son-btn.coupe { color: #8A919C; }`;
  document.head.appendChild(style);

  function contexte() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); ctx.onstatechange = () => dessiner(); }
    return ctx;
  }
  function bloque() { return !ctx || ctx.state !== "running"; }
  // un geste dans la page débloque le son (règle des navigateurs)
  ["pointerdown", "keydown"].forEach(t => document.addEventListener(t, () => {
    const c = contexte(); if (c && c.state !== "running") c.resume().then(dessiner, dessiner); else dessiner();
  }, true));

  function jouer() {
    const c = contexte(); if (!c || c.state !== "running") { dessiner(); return; }
    const t0 = c.currentTime + 0.02;
    [[880, 0], [1318.5, 0.16]].forEach(([f, d]) => {            // deux notes (la, mi), comme un carillon de messagerie
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.35, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.45);
      o.connect(g).connect(c.destination); o.start(t0 + d); o.stop(t0 + d + 0.5);
    });
  }

  function dessiner() {
    const barre = document.querySelector(".barre");
    if (!barre) return;
    if (!bouton) {
      bouton = document.createElement("button");
      bouton.type = "button"; bouton.className = "son-btn";
      bouton.setAttribute("data-ouvrir", "son");               // réglage local : aucun bandeau de confirmation
      bouton.onclick = () => {
        const c = contexte();
        if (actif && c && c.state !== "running") { c.resume().then(() => { jouer(); dessiner(); }, dessiner); return; }
        actif = !actif;
        try { localStorage.setItem(CLE, actif ? "1" : "0"); } catch (e) {}
        if (actif) { if (c && c.state !== "running") c.resume().then(jouer, () => {}); else jouer(); }
        dessiner();
      };
      barre.appendChild(bouton);
    }
    const b = actif && bloque();
    bouton.textContent = !actif ? "🔕 Son coupé" : b ? "🔔 Cliquer pour activer le son" : "🔔 Son activé";
    bouton.title = !actif ? "Cliquer pour entendre un carillon à chaque nouveau message"
      : b ? "Le navigateur bloque le son tant qu'on n'a pas cliqué dans la page" : "Un carillon à chaque nouveau message. Cliquer pour couper.";
    bouton.classList.toggle("bloque", b);
    bouton.classList.toggle("coupe", !actif);
  }

  let cleVue = null;
  function surveiller(ids, cle) {
    const liste = (ids || []).map(Number);
    if (cle !== undefined && cle !== cleVue) { cleVue = cle; vus = null; }   // autre animateur ou autre cellule : nouveau départ
    if (vus === null) { vus = new Set(liste); dessiner(); return; }
    const nouveaux = liste.filter(id => !vus.has(id));
    nouveaux.forEach(id => vus.add(id));
    if (nouveaux.length && actif && Date.now() - dernier > ECART_MIN_MS) { dernier = Date.now(); jouer(); }
    dessiner();
  }

  window.Son = {surveiller, jouer};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", dessiner); else dessiner();
})();
