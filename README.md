# Plateforme de pression médiatique « Nuée » : kit Grist

Exercice « Neige lourde », académie de Grenoble. Un réseau social fictif que les cellules joueuses suivent en lecture seule, alimenté automatiquement par une régie tenue par l'animateur presse (ANI 5).

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `widgets/fil.html` | Le fil d'actualité vu par les joueurs. |
| `widgets/regie.html` | La régie de l'animateur presse : publication automatique, pause, décalage, publication manuelle. |
| `data/Parametres.csv` | Une ligne de réglages : début réel (T0), décalage, pause, mode auto. |

Le filage de l'exercice (table `Publications`, fichier `Kit_Grist_Nuee.xlsx`) n'est pas versionné dans ce dépôt public : il est conservé à part par l'équipe d'animation. Colonnes attendues : voir ci-dessous.

## Hébergement

Ce dépôt ne contient que le code. Les données de l'exercice (filage, réponses) restent uniquement dans le document Grist.

Activation de GitHub Pages (une seule fois) : **Settings → Pages → Build and deployment → Source : Deploy from a branch → Branch : `main`, dossier `/ (root)` → Save**. Les widgets sont alors servis à `https://majouble.github.io/plateforme-pms-grist/widgets/`.

## Installation (environ 30 minutes)

### 1. Créer le document et importer les tables
1. Créer un document Grist vide.
2. **Ajouter → Importer depuis un fichier** : le filage `Kit_Grist_Nuee.xlsx` (onglets Publications et Parametres). Grist crée une table par onglet. Préférer le format .xlsx aux CSV : ouvrir un CSV puis le réenregistrer dans Excel casse les accents. Garder les noms de tables `Publications` et `Parametres` (les widgets les utilisent).
3. Régler les types de colonnes :

**Publications**
| Colonne | Type | Remarque |
|---|---|---|
| H_plus | Numérique | minutes après T0 (14h00 = 0) |
| Auteur, Identifiant, Texte, Media, Couleur, Inject_chrono, Notes_animation | Texte | `Media` = description d'une photo ou vidéo fictive |
| Type_compte | Choix | Média, Particulier, Parent, Témoin, Élu, Syndicat, Rumeur |
| Certifie | Booléen (case) | affiche le ✔ bleu |
| Likes, Partages, Reponses | Numérique | |
| Cible | Choix | TOUS, ACAD, 73, 74 (pour l'animation, non affiché aux joueurs) |
| Statut | Choix | **Brouillon, Prêt, Publié, Retenu** (orthographe exacte) |
| **Publie_le** | **Date et heure** (Europe/Paris) | colonne à **ajouter**, vide au départ |
| Image | Pièces jointes | colonne **facultative** à ajouter : une vraie image remplace alors le cadre gris |

**Parametres**
| Colonne | Type |
|---|---|
| Nom_reseau | Texte |
| Debut | Date et heure (Europe/Paris) |
| Decalage_min | Numérique |
| Pause, Auto, Engagement_auto | Booléen |

### 2. Page « Fil » (joueurs)
1. **Ajouter → Ajouter une page → Personnalisé**, table `Publications`.
2. Dans le panneau de droite, choisir **Créateur de widget personnalisé** (Custom Widget builder), coller tout le contenu de `widgets/fil.html` dans l'onglet **HTML**, laisser l'onglet JS vide, puis **Prévisualiser** et **Enregistrer**.
   **Recommandé** : utiliser la version hébergée sur GitHub Pages. Dans le panneau du widget, choisir « Saisir une URL personnalisée » et coller :
   `https://majouble.github.io/plateforme-pms-grist/widgets/fil.html`
   (régie : `https://majouble.github.io/plateforme-pms-grist/widgets/regie.html`). Une mise à jour du code sur `main` est alors prise en compte au prochain rechargement de Grist.
3. Accès du widget : **Lecture de la table**.
4. Pour changer le nom du réseau, modifier `NOM_RESEAU` en haut du script.

### 3. Page « Régie » (animateur presse)
1. Nouvelle page avec un widget personnalisé sur `Publications`, code de `widgets/regie.html`, accès **Accès complet au document**.
2. Conseillé : ajouter sur la même page une vue tableau de `Publications` pour corriger un texte en direct.

### 4. Règles d'accès (indispensable)
Le lien public donne accès à tout le document. Sans ces règles, les joueurs verraient les publications à venir.

Menu **Règles d'accès** :

1. **Table `Publications`** → Ajouter une règle :
   - Condition : `user.Access == VIEWER and rec.Statut != "Publié"`
   - Permissions : **tout refuser** (L, M, C, S barrés)
2. **Colonnes `Notes_animation`, `Inject_chrono`, `Cible`, `H_plus` de `Publications`** → règle de colonne :
   - Condition : `user.Access == VIEWER` → refuser la **lecture**
3. **Table `Parametres`** → Condition : `user.Access == VIEWER` → tout refuser.

Contrôle : dans les Règles d'accès, utiliser **« Voir en tant que… » un lecteur** (ou ouvrir le lien public en navigation privée). Seules les lignes « Publié » doivent apparaître, page Fil comme page de données brutes.

### 5. Partage
- **Partager → Accès public : Lecteur.** Les animateurs sont invités nommément en **Éditeur**.
- Donner aux cellules le lien direct de la page Fil (`…/p/N`), en mode intégré (`?embed=true`) ou avec ton paramètre de page unique habituel.

## Le jour J
1. **Avant le début** : toutes les publications en « Prêt » (ou « Brouillon » pour celles qu'on ne veut pas lancer automatiquement), `Publie_le` vide, `Auto` coché, `Pause` décoché.
2. **À T0 (14h00 scénario)** : cliquer **▶ T0 = maintenant** dans la régie. L'horloge affiche l'heure scénario.
3. **Pendant le jeu**, la régie publie chaque ligne « Prêt » dès que `T0 + H_plus + décalage` est atteint. L'animateur peut :
   - **⏸ Pause** : plus rien ne part, le fil reste figé ;
   - **Décalage ±1 / ±5 min** : retarde (+) ou avance (−) tout ce qui reste à publier ;
   - **Publier** une ligne tout de suite, **Retenir** une ligne (elle ne partira pas), **Dépublier** ;
   - **Passer en manuel** : seule la publication à la main fonctionne ;
   - ajouter une publication improvisée en tapant une ligne dans le tableau (Statut « Prêt » + H_plus, ou bouton Publier).
4. **Engagement auto** (si coché) : chaque minute, les likes, partages et réponses des publications de moins de 30 minutes augmentent de quelques pourcents, pour donner l'impression d'un emballement.
5. **L'onglet Régie doit rester ouvert** sur un poste pendant tout l'exercice : c'est lui qui publie. Mettre le poste sur secteur et désactiver la veille.

Côté joueurs, le fil se met à jour seul, sans recharger. Les nouvelles publications clignotent en jaune. Le bouton **Activer le son** fait sonner chaque arrivée (le navigateur exige ce premier clic).

## Points de vigilance
- **Noms fictifs** : tous les comptes sont inventés (Alpes Info 24, L'Écho des Alpes, Radio Cimes, InfoAlerte France…). Les lieux et établissements suivent le chrono v3 (La Plagne, RD221, Mâcot, collège La Garenne, école Laurent Molliex) ; les personnes restent fictives. Les médias restent fictifs pour ne pas attribuer de fausses publications à de vrais médias, et les comptes institutionnels sont marqués « exercice ».
- **Cohérence avec le chrono** : la colonne `Inject_chrono` indique l'inject auquel chaque publication fait écho. Si l'animation régule le chrono (retard), reporter le même décalage dans la régie.
- **Pièges volontaires** : deux fausses informations (InfoAlerte France à H+44 et H+94), un chiffre non officiel de la mairie (H+73), des mineurs filmés (H+71), un décès appris par les collègues sur les réseaux (H+76). À relier à la grille d'observation (« communication »).
- **Test à blanc** conseillé avec un compte lecteur et un poste régie, en avançant avec le bouton −5 du décalage pour faire partir les publications sans attendre. Remettre ensuite les statuts à « Prêt » et vider `Publie_le` avant le jour J.
- Le widget de régie charge `grist-plugin-api.js` depuis docs.getgrist.com. Sur une instance Grist interne sans accès Internet, remplacer cette adresse par celle de l'instance (`https://<instance>/grist-plugin-api.js`) dans les deux widgets.
