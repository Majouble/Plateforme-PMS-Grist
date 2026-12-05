# Plateforme de pression médiatique « Nuée » : kit Grist

Exercice « Neige lourde », académie de Grenoble. Un réseau social fictif que les cellules joueuses suivent en lecture seule, alimenté automatiquement par MAESTRO : la page Direction publie les posts à leur heure, sans écran de régie dédié.

Les pages Direction et Feuille de route forment **MAESTRO** (Module d'Animation des Exercices et Suivi en Temps Réel des Opérations), l'outil de la cellule d'animation. Elles ne dépendent pas du scénario : il suffit de remplacer les tables `Injects` et `Echeances`.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `widgets/fil.html` | Le fil d'actualité vu par les cellules, ouvert par leur lien personnel (depuis la 1.11.0, il n'est plus public). |
| `widgets/admin.html` | MAESTRO, la page d'administration : import d'une nouvelle version du chrono ou du kit, règles d'accès, création des pages. |
| `widgets/direction-v2.html` | La page de la DIRANIM (direction d'animation) : MAESTRO, pilotage du chronogramme, de la régulation et du fil Nuée. Vue d'ensemble avec les échéances en losanges dans la frise (clic : tenue, manquée, à venir) et le tableau des injects en pleine largeur (filtres « À traiter et 30 min / Tous / Joués » et par cellule, Reporter +5 par ligne ; l'état reste pointé par les animateurs). Grandes étapes de la frise : par défaut la colonne Phase des injects ; pour les changer sans toucher au chrono, ajouter une table `Phases` (colonnes Nom en texte, H_plus en numérique = minutes après T0, une ligne par étape). Le nom « v2 » est gardé pour ne pas changer l'adresse du widget dans les documents existants. |
| `widgets/feuille-de-route.html` | MAESTRO, la feuille de route de chaque animateur (une page par animateur, `?ani=…`), avec la messagerie intégrée : injects mail et téléphone distingués, envoi par la messagerie avec les documents de l'inject, réponses des cellules à traiter sur place (même sur un inject ancien), réaction de la cellule, consignes de la direction. |
| `widgets/observateur.html` | MAESTRO, la page des observateurs, pensée pour le téléphone : injects joués vers la cellule observée et une zone de commentaire, partagée en direct avec l'animateur (table `Commentaires`). Voir « 3 quater. Page « Observateur » ». |
| `widgets/messagerie.html` | Facultatif : MAESTRO, la messagerie. Une cellule joueuse y a sa boîte mail façon Outlook ; l'équipe d'animation y suit les échanges en lecture seule (les animateurs répondent depuis leur feuille de route). Accès par lien personnel, étanche par règles d'accès. Voir « Cellules : liens personnels, messagerie et fil Nuée ». |
| `widgets/composants/pieces-jointes.js` | Composant pièces jointes de la messagerie (envoi, empreinte, lecture avec la clé du lien). |
| `widgets/composants/entete.js` | Ligne d'en-tête : nom développé de MAESTRO et numéro de version (constante `VERSION`, à incrémenter à chaque mise à jour publiée). |
| `widgets/composants/etats.js` | Code couleur commun des états d'inject (couleur + symbole) : à venir bleu ○, à lancer orange ▶, en retard rouge !, joué vert ✓, pas de réponse cerclé rouge ?, annulé gris ×. |
| `widgets/composants/annuaire.js` | Bouton « 📞 Annuaire » en haut des pages (Direction, Feuille de route, Messagerie) : liste des numéros avec recherche ; sur la feuille de route, numéro de la cellule destinataire à côté du destinataire de l'inject. Lit la table `Annuaire`. |
| `widgets/composants/son.js` | Carillon (son synthétisé dans le navigateur, sans fichier) à l'arrivée d'un message : messagerie (messages reçus par la cellule, ou par l'animation) et feuille de route (nouveau message à répondre). Bouton « 🔔 Son » dans la barre pour couper ou remettre ; le navigateur exige un premier clic dans la page (bouton orange tant que ce n'est pas fait). |
| `widgets/bilan.html` | MAESTRO, la page Bilan des formateurs (sans IA) : chronologie rejouable par cellule, indicateurs, efficacité des injects avec export du chrono corrigé, dossier de débriefing imprimable par cellule. Voir « Fin de l'exercice et bilan ». |
| `widgets/composants/cellules.js` | Cellules et animateurs du scénario (depuis la 1.10.0) : lus dans les colonnes Cellule et Animateur des Injects, recopiés par la page Admin dans `Parametres` (colonnes Cellules, Animateurs, Direction). Aucun nom de cellule n'est écrit dans le code ; leur nombre est libre. Donne aussi les couleurs des étiquettes. |
| `widgets/composants/fin.js` | Fin de l'exercice : bandeau « Exercice terminé » et lecture seule des pages de jeu (feuille de route, messagerie, observateur) quand `Parametres.Termine` est coché. |
| `widgets/composants/retours.js` | Retour visuel des boutons : effet d'appui, bouton atténué pendant l'enregistrement, bandeau « ✓ … » de confirmation (rouge en cas d'échec). Ne change pas le comportement des widgets. |
| `data/Parametres.csv` | Une ligne de réglages : début réel (T0), décalage, pause, mode auto. |

Le filage de l'exercice (table `Publications`, fichier `Kit_Grist_Nuee.xlsx`) n'est pas versionné dans ce dépôt public : il est conservé à part par l'équipe d'animation. Colonnes attendues : voir ci-dessous.

## Hébergement

Ce dépôt ne contient que le code. Les données de l'exercice (filage, réponses) restent uniquement dans le document Grist.

Activation de GitHub Pages (une seule fois) : **Settings → Pages → Build and deployment → Source : Deploy from a branch → Branch : `main`, dossier `/ (root)` → Save**. Les widgets sont alors servis à `https://majouble.github.io/Plateforme-PMS-Grist/widgets/`.

## Installation rapide avec la page Admin (environ 5 minutes)
Le widget `widgets/admin.html` fait l'installation à ta place. Il faut être **propriétaire** du document.

1. Créer un document Grist vide. **Ajouter → Ajouter une page → Widget personnalisé** (sur n'importe quelle table), choisir **URL personnalisée** : `https://majouble.github.io/Plateforme-PMS-Grist/widgets/admin.html`, accès **Accès complet au document**. Renommer la page « Admin ».
2. **Importer** : choisir `Kit_Grist_Nuee.xlsx` (document neuf : toutes les tables sont créées, colonnes typées) ou, plus tard, une nouvelle version du chronogramme (`Chrono … v4.xlsx`, onglets « Chrono maître » et « Régulation »). L'aperçu indique ce qui sera créé, mis à jour (par n° pour les injects, par Code pour les posts), ajouté. **L'état de jeu est conservé** (statuts, heures réelles, notes, reports, publications, engagement), sauf si on coche « Remettre l'état de jeu à zéro ». Les lignes absentes du fichier ne sont supprimées que si on le coche. La table `Parametres` (horloge) n'est importée que si elle n'existe pas encore.
3. **Règles d'accès** : « Créer les règles manquantes » ajoute les règles de la section 4 ci-dessous (Grist recharge alors la page). Vérifier ensuite avec **Règles d'accès → Voir en tant que** un lecteur.
4. **Pages** : « Créer les pages cochées » crée Fil Nuée (lecture de la table), Direction, Feuille de route, Observateur et Bilan (accès complet), widgets déjà configurés. L'adresse des widgets est reprise de celle de la page Admin.
5. Reste à faire à la main : **Partage** (section 5) et le test à blanc. La page Admin peut rester dans le document : elle est inutile aux joueurs, qui n'ont qu'un accès lecteur.

Le fichier est lu dans le navigateur (bibliothèque SheetJS, `widgets/lib/`, licence Apache 2.0) : il n'est envoyé nulle part ailleurs que dans le document Grist.

## Installation manuelle (environ 30 minutes)

### 1. Créer le document et importer les tables
1. Créer un document Grist vide.
2. **Ajouter → Importer depuis un fichier** : le filage `Kit_Grist_Nuee.xlsx` (onglets Publications, Parametres, Injects, Echeances et Remontees ; 150 posts, 156 commentaires et 5 notes de la communauté ; les 82 injects du chrono maître et 13 injects de régulation en réserve). Grist crée une table par onglet. Préférer le format .xlsx aux CSV : ouvrir un CSV puis le réenregistrer dans Excel casse les accents. Garder les noms de tables (les widgets les utilisent).
3. Régler les types de colonnes :

**Publications**
| Colonne | Type | Remarque |
|---|---|---|
| Code | Texte | identifiant stable du post (P001…, C001… pour les commentaires) |
| Reponse_a | Texte | vide pour un post ; pour un **commentaire** ou une **note de la communauté**, le Code du post concerné |
| Cite | Texte | Code d'un post cité : avec un Texte, c'est une **citation** (le post d'origine apparaît dans un cadre) ; sans Texte, c'est un **repost** (« X a reposté ») |
| H_plus | Numérique | minutes après T0 (14h00 = 0). **Négatif** = post antérieur au début de l'exercice (bruit ambiant de la matinée) |
| Categorie | Choix | Inject, Bruit (bruit ambiant) |
| Vues | Numérique | facultatif : nombre de vues affiché sous le post (estimé sinon) |
| Auteur, Identifiant, Texte, Media, Couleur, Inject_chrono, Notes_animation | Texte | `Media` = description d'une photo ou vidéo fictive |
| Type_compte | Choix | Média, Particulier, Parent, Témoin, Élu, Syndicat, Rumeur, Institution, Sponsorisé (affiché comme une publicité), **Note** (note de la communauté) |
| Certifie | Booléen (case) | affiche le ✔ bleu |
| Likes, Partages, Reponses | Numérique | |
| Cible | Choix | TOUS ou nom d'une cellule (pour l'animation, non affiché aux joueurs) |
| Statut | Choix | **Brouillon, Prêt, Publié, Retenu** (orthographe exacte) |
| **Publie_le** | **Date et heure** (Europe/Paris) | colonne à **ajouter**, vide au départ |
| Heure_scenario | Formule (texte) | créée par la page Admin à l'import de Publications : heure du scénario (14h00 + temps écoulé depuis T0) affichée sous un post ouvert sur le fil, au lieu de l'heure réelle |
| Image | Pièces jointes | colonne **facultative** à ajouter : une image (PNG, JPG) ou une **vidéo** (MP4, WebM) jointe remplace le cadre gris. Les vidéos se lancent en boucle, sans le son, comme sur un vrai fil |

**Parametres**
| Colonne | Type |
|---|---|
| Nom_reseau | Texte |
| Debut | Date et heure (Europe/Paris) |
| Decalage_min | Numérique |
| Pause, Auto, Engagement_auto | Booléen |
| Pause_debut | Date et heure (vide) : remplie pendant une pause. À la reprise, la durée de la pause s'ajoute au décalage, pour toutes les pages : rien ne part en rafale |

### 2. Page « Fil » (joueurs)
1. **Ajouter → Ajouter une page → Personnalisé**, table `Publications`.
2. Dans le panneau de droite, choisir **Créateur de widget personnalisé** (Custom Widget builder), coller tout le contenu de `widgets/fil.html` dans l'onglet **HTML**, laisser l'onglet JS vide, puis **Prévisualiser** et **Enregistrer**.
   **Recommandé** : utiliser la version hébergée sur GitHub Pages. Dans le panneau du widget, choisir « Saisir une URL personnalisée » et coller :
   `https://majouble.github.io/Plateforme-PMS-Grist/widgets/fil.html`
   Une mise à jour du code sur `main` est alors prise en compte au prochain rechargement de Grist.
3. Accès du widget : **Accès complet au document** (depuis la 1.11.0 : Grist le demande pour afficher les images ; les règles d'accès limitent toujours ce que la personne voit). La page Admin, section 3, crée la page avec ce réglage, ou met à jour une page existante (« accès à mettre à jour »).
4. Les cellules ouvrent le fil **par leur lien personnel** (voir « Fil Nuée réservé aux cellules » ci-dessous) : il n'est plus public.
5. Pour changer le nom du réseau, modifier `NOM_RESEAU` en haut du script.

### Cellules et animateurs du scénario (1.10.0)
Le kit n'a pas de liste à tenir. **Les cellules sont les valeurs de la colonne `Cellule` des Injects, les animateurs celles de la colonne `Animateur`.** Le nom écrit dans le kit (« DSDEN 04 », « Rectorat ») sert à la fois d'identifiant et de libellé ; majuscules, accents et espaces en trop ne comptent pas. Leur nombre est libre. Codes réservés : `TOUS` (toutes les cellules joueuses) et `ANIM` (rôles joués par l'animation, dans l'annuaire et la messagerie). Pas de virgule dans un nom (Visible_par sépare les noms par des virgules).
- **Direction d'animation** (régulation, messages adressés à un rôle inconnu) : colonne `Direction` de l'onglet Parametres, sinon l'animateur des injects en Statut « Réserve ».
- **Rôle affiché** sur la feuille de route : colonne Fonction de la ligne `ANIM` de l'annuaire dont le Nom est l'animateur.
- **Import (page Admin, section 1)** : l'aperçu liste les cellules et les animateurs trouvés, et signale les noms des Echeances et de l'Annuaire absents des Injects (faute de frappe probable). Chaque nom est réécrit avec l'orthographe de sa première apparition dans les Injects, puis la liste est recopiée dans `Parametres` (colonnes Cellules, Animateurs, Direction) : les cellules joueuses, qui ne voient pas les Injects, la lisent là. Le bouton « Mettre à jour » de la section 1 refait cette recopie sans import (après une modification des Injects à la main).
- **Règles d'accès** : elles ne citent plus aucun nom de cellule. Une cellule joueuse est un compte (lien à clé) dont la Cellule est remplie et n'est pas `ANIM`. Un document installé avant la 1.10.0 garde les anciennes règles (liste ACAD, 73, 74) : **Installer ce qui manque** (section 4) les remplace.
- **Documents existants** (exercice neige, codes ACAD, 73, 74) : ils continuent de marcher et affichent ces noms courts. Modèle d'exemple à 4 cellules : `Modele_scenario_MAESTRO_exemple_cellules.xlsx` (dossier modèles du projet).

### Fil Nuée réservé aux cellules (1.11.0)
Jusqu'à la 1.10.0, les posts publiés étaient lisibles par quiconque ouvrait le document. Le socle demande que chaque cellule entre par son lien à clé : c'est désormais ce lien, et lui seul, qui ouvre le fil.
- **Règles d'accès** (page Admin, section 4, **Installer ce qui manque**) : la lecture publique du fil est retirée ; une cellule joueuse lit les posts publiés, sans les colonnes d'animation ; une personne sans lien ni compte ne voit rien.
- **Lien** : la cellule utilise le lien de sa messagerie et passe au fil par la liste des pages ; la clé suit la personne d'une page à l'autre.
- **Images** : le jeton du widget ne porte pas la clé du lien. Le fil la lit dans la seule ligne de `Comptes` que la cellule voit et la joint au téléchargement (`&cle_=…`), comme les pièces jointes de la messagerie.
- **Pages vues par les cellules** (page Admin, section 3) : Grist montre une page à quiconque peut lire une de ses tables. Les pages posées sur Publications, Parametres, Annuaire, Messages ou Comptes, autres que Messagerie et Fil Nuée, sont listées et se retirent en un clic. Aucune donnée n'est supprimée : la table reste dans **Données brutes**, où les propriétaires la consultent et la modifient (ex. l'annuaire). Une page qui contient un widget (ex. Admin) n'est pas cochée d'office : mieux vaut la reposer sur une table cachée aux cellules, comme Injects.
- **À vérifier sur une copie du document** avant l'exercice : Règles d'accès → « Voir en tant que » une cellule, puis sans lien.

### 3 bis. Page « Direction » (directeur d'animation)
Tables utilisées (onglets du kit) :

| Table | Colonnes | Remarque |
|---|---|---|
| `Injects` | N, Heure_prevue, H_plus (numérique), Phase, Animateur, Emetteur, Moyen, Destinataire, Cellule (nom de la cellule, ex. DSDEN 04, Rectorat ; TOUS = toutes), Inject, Attendus, Observations, **Statut** (Choix : Joué, Pas de réponse, Annulé, Réserve ; vide = automatique), **Heure_reelle** (Date et heure), **Report_min** (numérique), **Note_animateur**, **Constate**, **Repliques**, **Relance** | copie du « Chrono maître », plus les injects de régulation (n°101 et suivants, Statut « Réserve ») |
| `Echeances` | Heure, H_plus, Libelle, Cellule, Source, Etat (Choix : Tenue, Manquée ; vide = automatique), Commentaire | points de situation, audioconférence, points presse |
| `Remontees` | Heure (Date et heure), Auteur, Cellule, Texte, **Pour** | ce que les animateurs et observateurs signalent. `Pour` rempli (nom d'un animateur ou Tous) = consigne de la direction, affichée en tête de la feuille de route. Supprimer la ligne de test |

1. Nouvelle page, widget personnalisé (sur la table `Injects`), URL `https://majouble.github.io/Plateforme-PMS-Grist/widgets/direction-v2.html`, accès **Accès complet au document**.
2. Cinq onglets :
   - **Tour de contrôle** : horloge scénario, frise des injects par cellule avec le trait « maintenant », ce qui part dans les 10 minutes, échéances, charge des cellules (injects reçus en 15 min), remontées, état du fil Nuée ;
   - **Par animateur** : une ligne par animateur sur une heure glissante, pour voir qui est en retard ;
   - **Par cellule** : les cellules du scénario côte à côte ;
   - **Régulation** : les injects en réserve (Statut « Réserve »), par cellule, avec l'état de chaque cellule (charge, retards, échéances non tenues). **Accélérer** si une cellule est trop à l'aise, **alléger** si elle est noyée. « Jouer maintenant » le place à l'heure actuelle et envoie une consigne à l'animateur concerné. Un inject déclenché par erreur se remet en réserve depuis son détail ;
   - **Presse Nuée** : les posts à venir et les derniers publiés. **Publier maintenant** envoie un post sur le fil des joueurs, **Reporter +5** le décale de 5 minutes avec ses réponses (un post déjà dû repart de maintenant + 5), **Retenir** / **Rétablir**, **Dépublier**. Les 3 prochains posts sont aussi dans la carte « Presse » du tour de contrôle. La page Direction publie aussi elle-même les posts « Prêt » à leur heure (bouton **Nuée : auto / manuel** dans la barre du haut) et fait monter l'engagement. Si elle est fermée, les feuilles de route des animateurs prennent le relais pour la publication (pas pour l'engagement).
3. Un clic sur un inject ouvre son détail : répliques et relance prévues, **Joué** (horodate l'heure réelle), **Pas de réponse**, **Reporter +5**, **Annuler**, **Rétablir**, note.
4. L'horloge (table `Parametres`) est **commune à toutes les pages** : la pause générale, le décalage et la « Remise à zéro » s'appliquent partout. **Remise à zéro** (deuxième clic pour confirmer) remet le filage dans l'état du kit et fixe T0 à maintenant : posts (statut, heure, engagement d'origine, Publie_le vidé), injects (statut, heure réelle, report, notes, constats ; réserve rétablie ; injects ajoutés en direct supprimés), échéances. La messagerie (bouton de la page Admin) et les remontées ne sont pas touchées. L'état d'origine est mémorisé par la page Admin à chaque import du kit (table `Etat_initial`, sans page, invisible hors équipe). Pour garder l'horloge à 14h00 avant de commencer : Remise à zéro puis Pause générale.
5. Statut automatique : un inject non pointé passe « À lancer » à son heure, puis « En retard » 2 minutes après. Si les animateurs ne pointent pas leurs injects, décocher **Pointage par les animateurs** : tout inject passé est alors considéré comme joué à l'heure prévue.
6. Le formulaire du bas sert aussi à **envoyer une consigne** à un animateur (liste « Consigne pour »).

### 3 ter. Pages « Feuille de route » (animateurs)
1. La page Admin (section 3) crée une page « Feuille de route · <code> » par animateur de la colonne Animateur (DIRANIM, ANIM 73, ANIM 74, ANIM ACAD, ANIM RENFORT…) : widget personnalisé sur la table `Injects`, URL `https://majouble.github.io/Plateforme-PMS-Grist/widgets/feuille-de-route.html?ani=ANIM%2073`, accès **Accès complet au document**. Chaque page a son propre lien et rien n'est partagé avec les autres pages du poste (animateur, messages lus, vue de la liste) : deux feuilles de route ouvertes sur un même ordinateur ne se gênent pas.

   La page montre en haut les messages des cellules à traiter, la plus ancienne d'abord : réponse sur l'inject du jour, sur un inject ancien (bandeau orange « Réponse à un inject précédent ») ou nouveau sujet adressé à un de ses personnages (rattaché au dernier échange avec ce contact). Un inject « Mail » part par la messagerie (bouton « Envoyer ») avec les documents de l'inject joints d'office ; un inject téléphone se pointe « Appel passé ». **Validation en un geste** : la réaction de la cellule (colonne `Note_animateur`) s'écrit au-dessus du bouton, et « Appel passé » ou « Envoyer » note l'inject joué et enregistre la réaction en même temps. L'inject validé reste affiché en vert (« ✓ Inject n°… noté joué à … ») avec **Annuler** ; sa réaction se complète ensuite avec « Enregistrer le commentaire ». Le prochain inject à jouer s'affiche dessous : un clic l'ouvre à la place, comme la liste de gauche. Pour un mail, l'objet et le texte se modifient sur la carte avant l'envoi : le message part tel qu'il est écrit, le texte du chrono ne change pas. Sur la carte d'un inject pas encore joué, le sélecteur « ✉ Mail / 📞 Téléphone » change son moyen (colonne `Moyen`). Le bouton « + Nouvel inject » ajoute un inject au chrono de l'animateur (contact joué, cellule, mail ou téléphone, texte, pièce jointe) : joué tout de suite (un mail part par la messagerie) ou planifié à une heure scénario. Un message adressé à un rôle de l'annuaire va à l'animateur de `Joue_par` ; un rôle absent de l'annuaire va à la direction (voir « Rôles simulés »).
   Liste de gauche, trois filtres : « Mes injects » montre ses injects et, en grisé léger, la régulation en réserve de ses cellules (lecture seule, à jouer sur consigne de la DIRANIM) ; « Ma cellule » ajoute, en gris, les injects des autres animateurs de ses cellules (cellules où l'on a au moins 3 injects : ANIM RENFORT suit la 73 et la 74) ; « Tous les injects » ajoute ceux de tous les autres animateurs, toutes cellules. Le choix est mémorisé sur la page. Un clic sur un inject d'un autre animateur ouvre sa carte en lecture seule.
   Messages **hors inject** : un message d'une cellule adressé à un interlocuteur qu'aucun animateur n'a encore joué (« autre interlocuteur ») arrive dans « À répondre » chez tous les animateurs qui suivent cette cellule (pour la 74 : ANIM 74 et ANIM RENFORT), avec le badge ✉. Le premier qui répond (au nom de cet interlocuteur) ou classe le retire chez les autres. Le menu « Rattacher à un inject » donne au fil le n° d'un inject de la cellule : il passe alors à l'animateur de cet inject.
2. En haut, les consignes de la direction ; dans la colonne de gauche, **Signaler à la direction** (table `Remontees`).
3. **Sur téléphone** (écran de 560 px ou moins), la liste passe sous l'inject à jouer, et la carte du prochain appel affiche « Vous jouez … / Vous appelez … » puis le numéro de l'annuaire en grand : le toucher lance l'appel. La carte de l'inject précédent est masquée pour garder l'écran sur l'appel à passer.
4. Les **commentaires des observateurs** sur un inject (page Observateur) s'affichent en direct sur sa carte, sous la réaction de la cellule.

### 3 quater. Page « Observateur » (téléphone des observateurs)
1. La page Admin (section 3) crée la page « Observateur » : widget personnalisé sur la table `Injects`, URL `https://majouble.github.io/Plateforme-PMS-Grist/widgets/observateur.html`, accès **Accès complet au document**. Elle se partage avec le lien de l'équipe d'animation : les joueurs n'y ont pas accès.
2. Au premier passage, l'observateur choisit son nom (OBS A, B, C ou un nom libre) et la cellule qu'il observe ; le choix est mémorisé sur le téléphone. On peut aussi le fixer dans l'adresse : `observateur.html?obs=OBS%20B&cellule=74`.
3. La page liste les injects joués vers cette cellule, du plus récent au plus ancien. On touche un inject : on voit ses attendus, la réaction notée par l'animateur et les commentaires des autres observateurs, et une seule zone de texte pour publier le sien (pas de cotation ni de grille). Tout est partagé en direct : l'animateur voit les commentaires sur sa carte, l'observateur voit la réaction de l'animateur.
4. Table `Commentaires` (Heure, Auteur, Inject, Cellule, Texte) : créée par « Installer ce qui manque » (section messagerie de la page Admin), ou à défaut par la page Observateur au premier commentaire. Elle est invisible pour les joueurs (règle « Commentaires des observateurs », section 2 de la page Admin, ou règle « toutes les tables » de la messagerie).

### 4. Règles d'accès (indispensable)
Règles de base (page Admin, section 2) : une personne invitée en Lecteur ne voit jamais le chronogramme ni les posts à venir. Les cellules, elles, passent par leur lien personnel et les règles `MAESTRO-MSG` (section 4 de la page Admin, voir « Cellules : liens personnels, messagerie et fil Nuée »).

Menu **Règles d'accès** :

1. **Table `Publications`** → Ajouter une règle :
   - Condition : `user.Access == VIEWER and rec.Statut != "Publié"`
   - Permissions : **tout refuser** (L, M, C, S barrés)
2. **Colonnes `Notes_animation`, `Inject_chrono`, `Cible`, `H_plus` de `Publications`** → règle de colonne :
   - Condition : `user.Access == VIEWER` → refuser la **lecture**
3. **Tables `Parametres`, `Injects`, `Echeances` et `Remontees`** → Condition : `user.Access == VIEWER` → tout refuser. Les joueurs ne doivent jamais voir le chronogramme.

Contrôle : dans les Règles d'accès, utiliser **« Voir en tant que… »** un lecteur, puis une cellule (ou ouvrir son lien en navigation privée). Une cellule ne doit voir que les lignes « Publié », page Fil comme page de données brutes ; un lecteur sans lien, rien du fil.

### 5. Partage
- Les animateurs sont invités nommément en **Éditeur**, ou déclarés en `ANIM` dans `Comptes` (page Admin, section 4).
- Chaque cellule reçoit **son lien personnel** (page Admin, section 4, « Copier ») : il ouvre sa messagerie et le fil Nuée. Le fil n'a plus de lien public (1.11.0).
- **Accès public : Éditeur** (une cellule entrée par lien doit pouvoir écrire ses messages) ; les règles rendent cet accès inoffensif.

## Cellules : liens personnels, messagerie et fil Nuée

Une messagerie par cellule : chaque cellule joueuse écrit aux autres cellules ou à des interlocuteurs extérieurs (préfecture, mairie, établissement…), joués par l'animation. Les animateurs écrivent et répondent **uniquement depuis leur feuille de route** (injects mail, réponses « en tant que » le contact simulé, injects en direct). Pour l'équipe, la page Messagerie devient le **Suivi des échanges** (1.7.0), en lecture seule : filtres « En attente », « Tout » et « Entre cellules » avec leur nombre ; en attente, la plus longue attente en premier, en rouge au-delà de 5 minutes ; pour chaque conversation, l'animateur qui joue le contact (inject lié, sinon `Joue_par` de l'annuaire, sinon DIRANIM pour un rôle non identifié) ; « Nouvelle réponse » quand une cellule relance une conversation déjà ouverte ; recherche avec le nombre de conversations masquées. Un seul bouton, **Relancer**, qui écrit une consigne (table `Remontees`, colonne `Pour`) affichée en tête de la feuille de route de l'animateur. Rien n'est installé tant qu'on ne clique pas sur « Installer » dans la page Admin (section 4).

**Boîte mail d'une cellule (1.6.0), sur le modèle d'Outlook ou de Thunderbird.** En tête, « Vous êtes : DSDEN 74 ». Dossiers **Boîte de réception** (non lus en gras, avec leur nombre) et **Éléments envoyés** ; une ligne par message (De ou À, Objet, Heure), ou une par conversation avec la case « Grouper par conversation ». Volet de lecture avec De / À / Cc / Date et le message d'origine cité dessous. Barre d'outils : Nouveau message, Répondre, Répondre à tous, Transférer, recherche (les messages masqués par la recherche sont comptés). Destinataires **À** et **Cc** choisis dans une liste qui sépare les cellules de l'exercice et les extérieurs joués par l'animation : lignes `ANIM` de l'annuaire visibles par la cellule et dont `Joue_par` est rempli, plus les contacts déjà rencontrés. **Autre destinataire…** : la cellule écrit à un rôle absent de la liste en précisant qui elle cherche à joindre (organisme, fonction, nom). Un message à plusieurs destinataires s'écrit en une ligne par destinataire (les règles d'accès ne changent pas) ; ces lignes partagent la colonne `Envoi`, et `A_liste` / `Cc_liste` gardent la liste complète pour l'affichage et « Répondre à tous ». Ces trois colonnes sont ajoutées par **Installer ce qui manque** (page Admin, section 4) ; sans elles, chaque destinataire reçoit quand même le message. Une réponse ou un transfert cite le message d'origine dans le texte, comme Outlook ; la feuille de route des animateurs n'affiche que le texte propre.

**Accès par lien personnel (link key).** Chaque cellule joueuse entre par un lien qui porte sa clé (`…/p/N?cle_=…`), sans compte Grist. La clé suit la personne d'une page à l'autre du document. « Nouveau lien » dans la page Admin régénère la clé : l'ancien lien cesse aussitôt de fonctionner. Pièces jointes : Grist ne sert un fichier qu'avec la clé du lien ; les widgets la retrouvent seuls (ligne `Comptes` de la personne), y compris sur la feuille de route. Les formateurs se connectent avec leur compte et sont déclarés en `ANIM` avec leur e-mail ; les propriétaires sont toujours de l'équipe.

**Étanchéité.** Elle ne dépend pas du widget : les règles d'accès (mémo `MAESTRO-MSG`) ne transmettent à une cellule que ses messages. Elles s'ajoutent aux règles existantes sans les modifier et ferment le document par défaut : **hors équipe, aucun accès** (depuis la 1.11.0, le fil Nuée n'est plus lisible sans lien). Une cellule voit les posts publiés du fil, ses messages et leurs pièces jointes, l'heure scénario et sa propre ligne de `Comptes` (dont la clé de son lien). Elle ne voit ni les injects, ni les échéances, ni les remontées ; elle ne modifie ni ne supprime un message, n'écrit pas au nom d'une autre cellule, ne touche ni à la structure ni aux autres tables.

**Conséquences à connaître.**
- Grist ne laisse rien écrire à un lecteur, même avec un lien : **l'accès public du document doit passer à Éditeur**. Les règles ci-dessus rendent cet accès inoffensif (un visiteur sans clé ou avec une fausse clé ne voit rien ; à vérifier avec « Voir en tant que » sur une copie).
- Un formateur invité mais **non déclaré** dans `Comptes` perd l'accès au chrono. Déclarer tous les formateurs non propriétaires avant de passer l'accès public à Éditeur.
- Les pages créées par l'import (Publications, Parametres, Annuaire) sont visibles des cellules, en lecture et filtrées : page Admin, section 3, « Pages vues par les cellules », pour les retirer (les données restent dans « Données brutes »).

Installation :
1. Page Admin, section 4 : **Installer ce qui manque** (tables `Messages`, `Comptes` et `Documents`, colonnes de pièces jointes, attributs utilisateur `Compte` et `Membre`, 21 règles, page Messagerie). Grist recharge la page.
2. Ajouter une ligne par cellule (la liste propose les cellules du scénario : un lien est créé) et une par formateur non propriétaire (ANIM, nom d'animateur, e-mail de connexion).
3. Passer l'accès public à **Éditeur**, puis ouvrir chaque lien dans une fenêtre de navigation privée pour vérifier ce qu'il montre.

Un propriétaire peut prévisualiser l'écran d'une cellule avec `messagerie.html?cellule=74` dans l'URL du widget (l'étanchéité ne s'applique pas à lui). Dans la vue animation, `?ani=ANIM%2074` fixe le code de l'animateur pour un propriétaire.

**Dépôt groupé des pièces jointes** (page Admin, section 5) : on sélectionne tous les fichiers d'un coup. Un nom qui commence par le code d'un post (`P049_…`) remplit `Publications.Image` (colonne créée si besoin) ; les autres remplissent `Documents.Fichier` (ligne de même nom, sinon nouvelle ligne, n° d'inject lu dans `n034_…`). Un `Documents_a_importer_dans_Grist.csv` déposé avec les fichiers fournit les n° d'inject et les notes. Un fichier redéposé remplace l'ancien.

**Pièces jointes** (méthode reprise de PRISME, composant `widgets/composants/pieces-jointes.js`) : photos, PDF, documents Office et OpenDocument, texte, CSV, courriels, zip ; SVG, HTML, XML et JavaScript refusés. Une photo de plus de 1,5 Mo est réduite (2 048 px, JPEG). Les fichiers restent dans le document Grist (colonne `PJ`, type Pièces jointes). Comme l'envoi par l'API ne porte pas la clé du lien, le widget écrit « numéro:empreinte:nom » dans `PJ_envoi` et la colonne `PJ` (formule) ne retient que les pièces dont l'empreinte SHA-1 correspond : on ne peut pas citer la pièce d'une autre cellule en devinant son numéro. À la lecture, le widget ajoute la clé du lien au téléchargement ; Grist ne sert une pièce qu'à qui peut lire le message qui la cite. Seuls les images, PDF et textes s'ouvrent dans un onglet (adresse `blob:`) ; le reste se télécharge. Testé : la 73 et un lien sans clé reçoivent un refus sur les pièces de la 74 ; une fausse empreinte ne joint rien.

**Si une personne entrée par lien ne peut pas télécharger une pièce** (l'envoi, lui, fonctionne) : le bouton de la pièce affiche « clé du lien illisible ». Cause : une règle de la première version de la messagerie cachait la colonne `Cle` de `Comptes` à son porteur, et le widget ne pouvait pas joindre la clé au téléchargement. Page Admin, section 4 : « Actualiser » la signale « à retirer », « Installer ce qui manque » la retire. Rien d'autre à faire, la ligne de chacun reste invisible des autres.

**Réinitialiser la messagerie.** Page Admin, section 4 : « Vider la messagerie… » puis « Oui, tout supprimer » supprime tous les messages (après un essai à blanc, par exemple). Comptes, liens, documents et chrono ne changent pas.

**Documents de l'exercice.** Un propriétaire dépose une fois les documents fictifs (tableaux, fiches, photos) dans la page `Documents`, une ligne par fichier avec le n° de l'inject. L'animation les joint ensuite depuis la messagerie (menu « Document de l'exercice »), sans fichier sur son poste ; « Préparer » un inject joint d'office ses documents. Le widget télécharge la pièce, calcule son empreinte et cite son numéro : rien n'est renvoyé. La table `Documents` n'a pas de règle propre : la règle « toutes les tables » la cache aux cellules, qui ne reçoivent que les pièces qu'on leur envoie. Les documents restent dans Grist, jamais sur GitHub.

Limites de cette version : l'état « lu » d'une cellule est gardé sur chaque poste ; la feuille de route et la page Direction ne sont pas encore reliées à la messagerie (l'envoi des injects se fait depuis la vue animation, bouton « Injects à envoyer »).

## Le jour J
1. **Avant le début** : toutes les publications en « Prêt » (ou « Brouillon » pour celles qu'on ne veut pas lancer automatiquement), `Publie_le` vide, `Auto` coché, `Pause` décoché, `Pause_debut` vide. Dans `Injects` : `Statut`, `Heure_reelle` et `Report_min` vides, sauf les injects de régulation qui restent en « Réserve » (et gardent leur `H_plus`) ; `Echeances.Etat` vide.
2. **À T0 (14h00 scénario)** : cliquer **Remise à zéro** dans la page Direction, puis confirmer. L'horloge affiche l'heure scénario. Si l'exercice précédent n'a pas été archivé, la page le signale (voir « Fin de l'exercice et bilan »).
3. **Pendant le jeu**, la page Direction publie chaque ligne « Prêt » dès que `T0 + H_plus + décalage` est atteint. Le directeur peut :
   - **⏸ Pause** : plus rien ne part, le fil reste figé ;
   - **Horloge scénario ±1 / ±5 min** : +5 fait avancer l'horloge scénario de 5 minutes (les injects et posts suivants arrivent plus tôt), −5 la fait reculer (tout arrive plus tard). Une pause fait aussi reculer l'horloge de la durée de la pause ;
   - **Publier** une ligne tout de suite, **Retenir** une ligne (elle ne partira pas), **Dépublier** ;
   - **Passer en manuel** : seule la publication à la main fonctionne ;
   - ajouter une publication improvisée en tapant une ligne dans le tableau (Statut « Prêt » + H_plus, ou bouton Publier).
4. **Engagement auto** (si coché) : chaque minute, les likes, partages et réponses des publications de moins de 30 minutes augmentent de quelques pourcents, pour donner l'impression d'un emballement.
5. **La page Direction doit rester ouverte** sur le poste du directeur pendant tout l'exercice : c'est elle qui publie (les feuilles de route ouvertes prennent le relais si elle se ferme). Mettre le poste sur secteur et désactiver la veille.

6. **À la fin** : **Terminer l'exercice** dans la page Direction (voir ci-dessous), avant toute remise à zéro.

Au clic sur **Remise à zéro**, tout le bruit ambiant antérieur (H_plus négatif) part d'un coup, horodaté à son heure prévue : les joueurs découvrent un fil déjà vivant (« il y a 2 h », « il y a 45 min »). Pendant l'exercice, le bruit continue de tomber entre les injects.

Côté joueurs, le fil reprend la mise en page d'un fil social classique (menu à gauche, onglets « Pour vous » / « Abonnements », tendances calculées à partir des hashtags publiés). Il se met à jour seul, sans recharger. Les nouveaux posts s'affichent en surbrillance, avec une pastille « Voir N nouveaux posts » si le joueur a défilé vers le bas. Le bouton **Activer les alertes sonores** fait sonner chaque arrivée (le navigateur exige ce premier clic).

## Fin de l'exercice et bilan

**Terminer l'exercice** (page Direction, à côté de « Remise à zéro ») :
1. arrête l'horloge (comme une pause) et coche `Parametres.Termine` : les feuilles de route, la messagerie et la page Observateur affichent « Exercice terminé » et passent en lecture seule en quelques secondes (composant `fin.js`) ;
2. copie l'état de jeu dans la table `Archives` (créée au premier usage, sans page) : une ligne par exercice, avec Nom, Termine_le, Debut, Resume et Donnees (JSON : injects, échéances, posts, et les messages, remontées et commentaires à partir de 30 minutes avant T0) ;
3. rend la remise à zéro sans risque : la page Bilan relit l'archive. « Rouvrir l'exercice » décoche `Termine` et relance l'horloge ; terminer à nouveau met la même archive à jour.

**Remise à zéro** d'un exercice joué mais non archivé : la page propose « Archiver d'abord » ou « C'était un essai : remettre à zéro sans archiver ». La remise à zéro décoche `Termine` ; l'archive reste dans `Archives`.

**Page Bilan** (`bilan.html`, créée par la page Admin, section 3, accès complet ; équipe d'animation seulement). En haut, le choix de l'exercice (archives, ou « Exercice en cours » lu en direct dans les tables) et le filtre par cellule. Quatre onglets :
- **Chronologie** : une ligne par cellule et une pour le fil Nuée, en heures scénario : injects joués (vert) ou sans réponse (rouge), messages envoyés par la cellule, posts publiés, commentaires des observateurs. Le curseur rejoue le temps ; un clic sur un point affiche le détail (attendus, réaction notée, commentaires) et « Épingler au dossier ».
- **Indicateurs** par cellule, calculés sans jugement : injects joués sur injects dus, sans réponse, délai médian de réponse aux mails de l'animation, messages envoyés, échéances notées tenues, commentaires d'observateurs, messages par quart d'heure.
- **Injects** : efficacité (Atteint, Partiel, Sans effet) et proposition pour la suite, par inject. **Exporter le chrono corrigé** télécharge un classeur Excel (onglet `Injects`) : le chrono remis à l'état « à jouer », avec les colonnes Bilan_joue, Bilan_reaction, Bilan_efficacite et Bilan_proposition, base de la version suivante. Le chrono du document n'est pas modifié.
- **Dossier de débriefing** : une page par cellule, à imprimer ou enregistrer en PDF : chiffres clés, moments épinglés, points forts et pistes de travail écrits par les formateurs. Aucune personne n'est nommée.

Ce que les formateurs saisissent va dans la table `Bilan_notes` (Archive, Type, Cellule, Cle, Valeur, Modifie_le), créée au premier usage. Une note saisie pendant le jeu (exercice en cours) est rattachée à l'archive au moment de « Terminer l'exercice ». `Archives` et `Bilan_notes` sont invisibles pour les joueurs (règles de la section 2 de la page Admin, ou règle « toutes les tables » de la messagerie).

## Commentaires

Un commentaire est une ligne comme les autres de `Publications`, avec dans `Reponse_a` le Code du post commenté. Il suit donc le même circuit : statut, heure `H_plus`, publication automatique par la page Direction, règle d'accès.

- Dans le fil, chaque post affiche ses deux derniers commentaires publiés, reliés par un filet, puis « Afficher les N réponses ». Un clic sur un post ouvre la vue détaillée avec tous les commentaires ; la flèche ← ramène au fil.
- Un commentaire dont le post n'est pas encore publié reste invisible jusqu'à la publication du post.
- Le compteur de réponses affiche le plus grand des deux nombres : la colonne `Reponses` (volume simulé) ou le nombre de commentaires réellement publiés.
- Pour improviser un commentaire en direct : ajouter une ligne avec `Reponse_a` = Code du post, puis **Publier maintenant** dans l'onglet Presse Nuée de la page Direction.

## Notes de la communauté, citations et reposts

- **Note de la communauté** : une ligne avec `Type_compte` = Note et `Reponse_a` = Code du post. À sa publication, l'encadré « Des lecteurs ont ajouté du contexte » apparaît sous le post visé. Le filage en contient 4, publiées 14 à 22 minutes après les rumeurs qu'elles corrigent.
- **Citation** : une ligne avec `Cite` = Code du post cité et un Texte. **Repost** : même chose sans Texte.
- Une citation, un repost ou une note dont le post d'origine n'est pas encore publié reste invisible jusqu'à sa publication.

## Dépannage

- **Le fil joueur reste vide alors que la Direction publie** : presque toujours, l'accès du widget n'a pas été accordé. Panneau de droite du widget → **Accès** → « Accès complet au document » → **Accepter** (ou page Admin, section 3, « accès à mettre à jour »). Une cellule doit aussi être entrée par son lien personnel : sans clé, le fil ne reçoit rien. Après 5 secondes sans données, le fil affiche lui-même ce rappel. Vérifier aussi que la source du widget est bien la table `Publications`, sans filtre ni « Sélectionner par ».
- **Diagnostic** : ajouter `?debug=1` à l'URL du widget (`…/widgets/fil.html?debug=1`). Le fil affiche le nombre de lignes reçues, les statuts trouvés et les noms de colonnes.
- **Accents cassés** : réimporter depuis le fichier `.xlsx`. Les widgets tolèrent un statut abîmé (« PubliÃ© » est reconnu comme « Publié »).

## Points de vigilance
- **Noms fictifs** : tous les comptes sont inventés (Alpes Info 24, L'Écho des Alpes, Radio Cimes, InfoAlerte France…). Les lieux et établissements suivent le chrono v3 (La Plagne, RD221, Mâcot, collège La Garenne, école Laurent Molliex) ; les personnes restent fictives. Les médias restent fictifs pour ne pas attribuer de fausses publications à de vrais médias, et les comptes institutionnels sont marqués « exercice ».
- **Cohérence avec le chrono** : la colonne `Inject_chrono` indique l'inject auquel chaque publication fait écho. Si l'animation régule le chrono (retard), reporter le même décalage dans l'onglet Presse Nuée de la page Direction.
- **Pièges volontaires** : deux fausses informations (InfoAlerte France à H+44 et H+94), un chiffre non officiel de la mairie (H+73), des mineurs filmés (H+71), un décès appris par les collègues sur les réseaux (H+76). À relier à la grille d'observation (« communication »).
- **Test à blanc** conseillé avec un compte lecteur et un poste Direction, en avançant avec le bouton +5 de l'horloge scénario pour faire partir les publications sans attendre. Remettre ensuite les statuts à « Prêt » et vider `Publie_le` avant le jour J.
- Les widgets chargent `grist-plugin-api.js` depuis l'instance Grist qui les affiche (`https://grist.numerique.gouv.fr/grist-plugin-api.js`, depuis la 1.9.1), et aucune autre ressource extérieure : polices du système, SheetJS hébergé dans `widgets/lib/`. Sur une autre instance, remplacer cette adresse par `https://<instance>/grist-plugin-api.js` dans chaque page `widgets/*.html`.

### Annuaire téléphonique
1. Page Admin, section 4 : **Installer ce qui manque** ajoute la table `Annuaire` (Cellule, Nom, Fonction, Telephone, Remarque, Visible_par), sa page, et 4 règles d'accès : l'équipe voit tout ; une cellule joueuse ne voit que les lignes où elle figure dans `Visible_par` (liste ACAD, 73, 74 : les interlocuteurs qui l'animent), sans pouvoir rien modifier. `Visible_par` sans cellule = équipe seulement. On peut aussi y citer des animateurs (ANIM 73, DIRANIM… ; choix ajoutés par « Installer ce qui manque ») : la ligne n'est alors montrée qu'à ces animateurs sur leur feuille de route (sans animateur cité : tous). Ce tri entre animateurs est un filtre d'affichage du widget, pas une règle d'accès, car tous les animateurs partagent l'accès « équipe ». Modèle fourni : interlocuteurs simulés visibles de la cellule qu'ils animent, numéros d'une cellule visibles des deux autres, numéros des animateurs pour l'équipe seulement. Depuis la 1.5.0, le même bouton retire l'ancienne règle `Visible_joueurs` et place la nouvelle avant la lecture accordée aux cellules.

**Rôles simulés (1.6.1).** Une ligne `ANIM` de l'annuaire dont la colonne `Joue_par` est remplie décrit un rôle joué par l'animation (Nom = le rôle, ex. « Mairie de Cluses » ; `Joue_par` = l'animateur, ex. « ANIM 74 », ou plusieurs séparés par une virgule ; `Adresse_fictive` facultative, affichée dans la boîte mail des cellules). Les cellules qui figurent dans `Visible_par` le trouvent dans leurs destinataires. Un message adressé à ce rôle, hors inject, arrive dans « À répondre » chez les animateurs de `Joue_par`. Un message adressé à un rôle absent de l'annuaire (« Autre destinataire… ») arrive chez la direction (DIRANIM), marqué « Rôle non identifié ». Un annuaire sans aucun `Joue_par` garde l'ancien comportement : le message va à tous les animateurs qui suivent la cellule. Les deux colonnes sont ajoutées par **Installer ce qui manque** ou par l'import du modèle de scénario.
2. Remplir la table : directement dans la page « Annuaire », ou en important un classeur qui a un onglet « Annuaire » (page Admin, section 1 ; l'import remplace tout l'annuaire).
3. Cellule `ANIM` : équipe d'animation et interlocuteurs qu'elle simule (préfecture, mairie, IEN…), avec le numéro de l'animateur qui les joue ; autres valeurs : les cellules joueuses, écrites comme dans les Injects. La ligne `ANIM` dont le Nom est un animateur donne, par sa Fonction, le rôle affiché sur sa feuille de route.
4. Sur la feuille de route, le numéro affiché est celui de la ligne de la cellule destinataire dont la Fonction (ou le Nom) ressemble au destinataire de l'inject, sinon la première ligne de cette cellule.
