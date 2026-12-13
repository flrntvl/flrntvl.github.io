---
title: Agent Pets
description: Des petits compagnons animés en pixel art qui réagissent à ce que font vos agents de code, pour Orca, Codex et tout outil qui lit le format .codex-pet.
lang: fr
translationKey: agent-pets
stack: ['Hugo', 'Python', 'Pillow', 'Web Components', 'GitHub Actions']
status: En ligne
year: 2026
date: 2026-12-11
updated: 2026-12-13
role: Conception, direction artistique et développement, avec Claude Code
hosting: GitHub Pages
repo: https://github.com/flrntvl/agent-pets
url: https://pets.flrntvl.dev/fr/
coverSprites:
  - { sheet: ../../../assets/projects/agent-pets/pets/bloup.webp, row: 0, frames: 6, duration: 1600, caption: Au repos }
  - { sheet: ../../../assets/projects/agent-pets/pets/braise.webp, row: 7, frames: 6, duration: 900, caption: Au travail }
  - { sheet: ../../../assets/projects/agent-pets/pets/timini.webp, row: 6, frames: 6, duration: 1100, caption: En attente }
  - { sheet: ../../../assets/projects/agent-pets/pets/bambou.webp, row: 8, frames: 6, duration: 1100, caption: Terminé }
coverAlt: 'Quatre compagnons Agent Pets, chacun dans un état de l’agent : un axolotl au repos, un dragon au travail, un chat qui t’attend et un panda qui fête une tâche finie.'
---

## L’idée

[Orca](https://orca.dev/), un environnement de développement pour agents de code, peut afficher un petit compagnon animé dans un coin de l’écran. Ce compagnon suit l’état de la session : il s’active pendant que l’agent travaille, attend quand l’agent a besoin de vous, et fête la fin de la tâche. Il se décrit au format `.codex-pet`, celui de [Codex](https://openai.com/codex/) : les pets d’Agent Pets marchent donc dans Orca, dans Codex et dans tout outil qui sait lire ce format.

Agent Pets est un side project du soir : une collection de +13 compagnons originaux, un site pour les présenter, les essayer et les télécharger, et de quoi créer les siens.

## Des pets dessinés en code

Les pets de la collection sont dessinés par un script Python avec [Pillow](https://github.com/python-pillow/Pillow), sans logiciel de dessin : une toile de 48 × 52 pixels, un calque par partie du corps avec un contour automatique, puis un agrandissement ×4 sans lissage pour garder les pixels nets.

Ce code est publié avec chaque pet : son fichier `draw.py` décrit le personnage et ses 9 animations, en s’appuyant sur une petite boîte à outils commune : toile, contours, couleurs et effets partagés (bulle, cœurs, étincelles, feux d’artifice…). Une pose n’est qu’un dictionnaire : la forme des yeux, la position des bras, les effets à afficher. Un script assemble ensuite toutes les poses en une planche. Une variante de couleur tient en quelques lignes : elle reprend le dessin d’un autre pet et ne change que sa palette.

Le format impose ses contraintes :

- une planche de 1536 × 1872 pixels, découpée en 9 rangées : une par animation (repos, déplacement à droite et à gauche, salut, saut, échec, attente, travail, tâche terminée) ;
- aucun pixel ne doit toucher le bord de sa case, sinon il déborde sur l’image voisine ;
- chaque pet doit rester lisible de 60 à 360 pixels de haut, les deux extrêmes du réglage de taille d’Orca.

Le script de génération signale toute image qui touche le bord de sa case, et produit des aperçus à 60, 180 et 360 pixels, sur fond clair et sur fond sombre.

![Bloup Blue dans quatre de ses états, à 60, 180 et 360 pixels de haut, sur fond clair à gauche et sur fond sombre à droite.](../../../assets/projects/agent-pets/sizes.png)

## Le site

Chaque pet a sa page : on y essaie chaque état, on change sa taille comme dans Orca, on voit les 9 animations de sa planche, on lit le script qui l’a dessiné et on télécharge le zip. Les animations reprennent les délais réels d’Orca, image par image, pour que l’aperçu soit fidèle.

<video src="/projects/agent-pets/page.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="La page de Bloup Blue, un axolotl bleu : on passe d’un état à l’autre et on change sa taille avec le curseur."></video>

Le bouton « Aperçu dans Orca » ouvre une fausse fenêtre d’IDE : le terminal et la liste des worktrees suivent l’agent, du travail à l’attente puis à la fin de la tâche. On peut aussi faire glisser le pet pour le voir courir.

<video src="/projects/agent-pets/preview.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="L’aperçu dans Orca : Bloup Blue flotte dans une fausse fenêtre d’IDE dont le terminal suit les états de l’agent, puis il est déplacé à la souris."></video>

Une galerie permet de chercher les pets et de les filtrer par espèce. Chaque page indique quand le pet a été ajouté et mis à jour, dates lues dans l’historique git, et les différentes versions d’un même pet renvoient les unes aux autres.

![La galerie d’Agent Pets : un champ de recherche, un filtre par espèce, un tri par date d’ajout, puis les fiches de Bouboule, Timini v2, Santa et Bambou avec leur bouton de téléchargement.](../../../assets/projects/agent-pets/gallery-fr.png)

Pour installer un pet, on dézippe son fichier. Dans Orca, on ouvre le menu Pet de la barre d’état, « Import .codex-pet bundle… », et on choisit le dossier. Dans Codex, on copie le dossier dans son dossier de pets, puis Réglages, Pets, Refresh.

Le site est construit avec [Hugo](https://github.com/gohugoio/hugo), en français et en anglais, sans framework JavaScript : quelques [Web Components](https://developer.mozilla.org/fr/docs/Web/API/Web_components) (aperçu, galerie…) et du CSS pur pour les animations.

## Créer son compagnon

Le plus simple est de partir du pet existant le plus proche, dans un clone du dépôt. Un script le copie sous un nouveau nom, avec des champs à remplir, et génère une première planche. On modifie ensuite son `draw.py` pas à pas : la palette d’abord, puis les formes, puis ce qu’il fait dans chaque état, en régénérant les aperçus à chaque étape. Les scripts ont besoin de Pillow, à installer une fois dans un environnement virtuel :

```bash vars="id=renard; nom=Renard; pseudo=mon-pseudo"
$ python3 -m venv .venv && source .venv/bin/activate
$ pip install -r requirements.txt
$ python3 scripts/new_pet.py <id> --from timini --name <nom> --author <pseudo>
$ python3 scripts/build_pet.py <id> --preview
```

Pour l’essayer dans Orca en cours de route, `python3 scripts/build_pet.py <id> --out <dossier>` écrit un dossier prêt à importer, sans toucher au pet du dépôt.

On peut aussi écrire un `draw.py` de zéro, ou dessiner la planche à la main dans son logiciel de pixel art préféré, sans une ligne de code.

### Avec un agent de code

Le dépôt fournit aussi un skill, `create-pet`, qui reprend la méthode utilisée pour dessiner les pets du site avec Claude Code. On le lance avec `/create-pet`, ou simplement en décrivant son personnage, par exemple « un petit renard qui jongle pendant que mes agents travaillent, fait la sieste quand ils m’attendent et un salto arrière quand c’est fini ». L’agent pose ses questions, part du pet le plus proche, montre le visage avant de l’animer (c’est là que se font la plupart des retouches), puis anime chaque rangée et montre le résultat avant de conclure.

Le skill garde aussi les leçons des premiers pets : pas de texte ni de symbole d’interface, des effets qui ne cachent jamais le visage, des formes assez simples pour rester lisibles à 60 pixels. Claude Code le trouve tout seul dans le dépôt, et un autre agent peut suivre le même fichier.

## Ouvert aux contributions

Chacun peut proposer son propre compagnon par pull request. Un script vérifie automatiquement chaque proposition (taille de la planche, bords des cases, champs obligatoires et, pour un pet dessiné en code, que la planche correspond exactement à son `draw.py`), puis le site est construit avec elle, avant même de relire son code.

Le code des scripts et du site est sous licence [MIT](https://github.com/flrntvl/agent-pets/blob/main/LICENSE). Les pets, leur `draw.py` compris, sont sous licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr), sauf mention contraire dans leur `meta.json` : on peut les réutiliser et les modifier, à condition de citer leur auteur.
