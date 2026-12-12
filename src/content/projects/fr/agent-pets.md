---
title: Agent Pets
description: Des petits compagnons animés en pixel art pour Orca et Codex, qui réagissent à ce que font vos agents de code.
lang: fr
translationKey: agent-pets
stack: ['Hugo', 'Python', 'Pillow', 'Web Components', 'GitHub Actions']
status: En ligne
year: 2026
role: Conception, pixel art et développement
hosting: GitHub Pages
repo: https://github.com/flrntvl/agent-pets
url: https://pets.flrntvl.dev/fr/
cover: ../../../assets/projects/agent-pets/cover.gif
coverAlt: 'Le haut du site Agent Pets : le titre « Tiny pixel art companions for your agents » et trois compagnons animés, un dragon violet, un chat tigré et un panda en kimono.'
---

## L’idée

[Orca](https://orca.dev/), un environnement de développement pour agents de code, peut afficher un petit compagnon animé dans un coin de l’écran. Ce compagnon suit l’état de la session : il s’active pendant que l’agent travaille, attend quand l’agent a besoin de vous, et fête la fin de la tâche. Il se décrit au format `.codex-pet`, le même que [Codex](https://openai.com/codex/).

Agent Pets est un side project du soir : une collection de 11 compagnons originaux, et un site pour les présenter, les essayer et les télécharger.

## Des pets dessinés en code

Chaque pet est dessiné par un script Python avec Pillow, sans logiciel de dessin : une toile de 48 × 52 pixels, un calque par partie du corps avec un contour automatique, puis un agrandissement ×4 sans lissage pour garder les pixels nets.

Le format impose ses contraintes :

- une planche de 1536 × 1872 pixels, découpée en 9 rangées : une par animation (repos, déplacement à droite et à gauche, salut, saut, échec, attente, travail, tâche terminée) ;
- aucun pixel ne doit toucher le bord de sa case, sinon il déborde sur l’image voisine ;
- chaque pet doit rester lisible de 60 à 360 pixels de haut, les deux extrêmes du réglage de taille d’Orca.

## Le site

Chaque pet a sa page : on y essaie chaque état, on change sa taille comme dans Orca, on voit les 9 animations de sa planche et on télécharge le zip. Les animations reprennent les délais réels d’Orca, image par image, pour que l’aperçu soit fidèle.

<video src="/projects/agent-pets/page.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="La page de Bloup Blue, un axolotl bleu : on passe d’un état à l’autre et on change sa taille avec le curseur."></video>

Le bouton « Aperçu dans Orca » ouvre une fausse fenêtre d’IDE : le terminal et la liste des worktrees suivent l’agent, du travail à l’attente puis à la fin de la tâche. On peut aussi faire glisser le pet pour le voir courir.

<video src="/projects/agent-pets/preview.mp4" width="1920" height="1192" controls autoplay loop muted playsinline aria-label="L’aperçu dans Orca : Bloup Blue flotte dans une fausse fenêtre d’IDE dont le terminal suit les états de l’agent, puis il est déplacé à la souris."></video>

Le site est construit avec Hugo, en français et en anglais, sans framework JavaScript : deux Web Components pour l’aperçu, et du CSS pur pour toutes les autres animations.

## Ouvert aux contributions

Chacun peut proposer son propre compagnon par pull request. Un script vérifie automatiquement chaque proposition (taille de la planche, bords des cases, champs obligatoires), puis le site est construit avec elle, avant toute relecture.

## Et ensuite

D’autres pets sont en préparation, et le site continuera d’évoluer.
