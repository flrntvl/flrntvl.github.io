---
title: Supprimer les branches Git locales disparues du remote
description: Les commandes pour supprimer les branches locales dont la branche distante a été supprimée, et que faire de celles qui résistent.
lang: fr
translationKey: delete-gone-git-branches
category: Git
os:
  linux: true
  macos: true
  windows: false
testedOn: ['macOS 27 (Git 2.54, zsh, bash)']
verifiedAt: 2026-12-17
date: 2026-12-17
tags: ['git', 'branch', 'bash', 'zsh']
---

Une PR est mergée, la branche est supprimée sur GitHub… mais elle reste dans `git branch`. Après quelques semaines, on se retrouve avec une liste de branches mortes. Voici comment faire le ménage, et pourquoi certaines branches résistent.

## Avec bash ou zsh (Linux, macOS, WSL)

Trois étapes, détaillées plus bas dans [Comment ça marche](#comment-ça-marche).

**1. Mettre à jour la liste des branches distantes.** Les branches locales dont la branche distante a été supprimée sont alors marquées `[gone]`.

```bash
$ git fetch --prune
```

**2. Voir les branches qui vont être supprimées** (facultatif). La commande affiche les branches marquées `[gone]`, sans rien supprimer.

```bash
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
  awk '$2 == "[gone]" {print $1}'
```

**3. Les supprimer.** C’est la commande de l’étape 2, avec une ligne en plus : `xargs git branch -D` supprime chaque branche de la liste.

```bash
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
  awk '$2 == "[gone]" {print $1}' |
  xargs -r git branch -D
```

## Comment ça marche

### 1. `git fetch --prune`

Un simple `git fetch` ne retire jamais les références distantes (`origin/ma-branche`) qui ont disparu du remote. Avec `--prune` (ou `-p`), Git les supprime localement.

Conséquence : toute branche locale qui suivait une de ces références voit son upstream[^upstream] marqué **`gone`** :

```console title="terminal"
$ git branch -vv
  feat/old-stuff a1b2c3d [origin/feat/old-stuff: gone] feat: old stuff
* main           d4e5f6a [origin/main] chore: latest
```

### 2. Lister les branches `[gone]`

On pourrait faire un `git branch -vv | grep ': gone]'`, mais parser cette sortie est fragile :

- la branche courante est précédée de `*`, celles ouvertes dans un autre worktree[^worktree] de `+` ;
- un message de commit contenant `: gone]` donne un faux positif ;
- le format est pensé pour les humains, pas pour les scripts.

`git for-each-ref` est fait pour ça : on choisit exactement les champs à afficher. `%(refname:lstrip=2)` donne le nom de la branche sans le préfixe `refs/heads/` (`%(refname:short)` ajouterait `heads/` devant si un tag portait le même nom, et `git branch -D` ne trouverait plus la branche).

```console title="terminal"
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads
feat/old-stuff [gone]
feat/wip [ahead 2]
main
```

`%(upstream:track)` vaut `[gone]` quand l’upstream a disparu, `[ahead 2]`, `[behind 1]` ou `[ahead 2, behind 1]` quand la branche a de l’avance ou du retard sur lui, et rien du tout quand elle est à jour **ou** n’a pas d’upstream.

### 3. Supprimer

`awk` garde le nom des branches dont le second champ est exactement `[gone]`, puis `xargs` les passe à `git branch -D`. L’option `-r` évite de lancer `git branch` quand la liste est vide.

## `-d` ou `-D` ?

- `git branch -d` refuse de supprimer une branche que Git ne considère pas comme mergée.
- `git branch -D` supprime sans vérifier.

Le souci : avec un **squash merge** ou un **rebase merge**[^squash] (très courants sur GitHub et GitLab), les commits de ta branche ne se retrouvent pas tels quels sur `main`. Git considère donc qu’elle n’est pas mergée, et `-d` refuse :

```console title="terminal"
$ git branch -d feat/old-stuff
error: the branch 'feat/old-stuff' is not fully merged
```

D’où le `-D` dans la commande. Si tu préfères la prudence, mets `-d` : Git supprime ce qu’il peut et affiche une erreur pour chaque branche qu’il refuse, à vérifier à la main.

## Le piège : la branche qui ne veut pas partir

Tu lances le script, et pourtant une branche est toujours là :

```console title="terminal"
$ git branch -vv
  feat/home-feed 9f8e7d6 feat: home feed
* main           d4e5f6a [origin/main] chore: latest
```

Regarde bien : **rien entre crochets** pour `feat/home-feed`. La branche n’a **pas d’upstream**. Git ne sait pas qu’elle correspondait à une branche distante, il ne peut donc pas la marquer `gone`, et le script l’ignore.

Ça arrive typiquement quand :

- la branche a été poussée avec `git push origin ma-branche`, sans `-u` ;
- elle n’a jamais été poussée (créée en local pour essayer quelque chose, puis oubliée).

Même résultat si l’upstream affiché est `[origin/main]` : la branche a été créée avec `git switch -c feat/home-feed origin/main`, elle suit donc `main`, qui ne disparaîtra jamais.

### Diagnostiquer

Est-elle déjà contenue dans `main` ?

```bash
$ git branch --merged main
```

Qu’a-t-elle de plus que `main` ?

```bash vars="branche=feat/home-feed"
$ git log main..<branche> --oneline
```

### Supprimer

- Elle apparaît dans `--merged main`, ou le `git log` n’affiche rien : `git branch -d` la supprime sans risque.
- Sinon, vérifie que son contenu a bien été mergé autrement (squash, cherry-pick…), puis supprime-la avec `git branch -D`.

```bash vars="branche=feat/home-feed"
$ git branch -d <branche>
```

### Elle a un upstream, mais pas `gone`

Si `git branch -vv` affiche `[origin/feat/home-feed]` **sans** `gone` juste après un `git fetch --prune`, la branche existe encore sur le remote. Pour l’y supprimer aussi :

```bash vars="branche=feat/home-feed"
$ git push origin --delete <branche>
```

## Ne plus y penser

**Prune automatique à chaque `fetch` et `pull`** :

```bash
$ git config --global fetch.prune true
```

**Upstream configuré automatiquement au premier `push`** (Git 2.37 ou plus récent) :

```bash
$ git config --global push.autoSetupRemote true
```

Ce réglage ne joue que pour un `git push` **sans argument** : `git push origin ma-branche` ne configure toujours pas d’upstream. Pousse une nouvelle branche avec `git push` tout court (ou `git push -u origin ma-branche`).

**Une commande `git-gone`**

Dans ton `~/.zshrc` ou `~/.bashrc` :

```bash title="~/.zshrc"
git-gone() {
  git fetch --prune &&
    git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
    awk '$2 == "[gone]" {print $1}' |
    xargs -r git branch -D
}
```

Ouvre un nouveau terminal, puis lance `git-gone`.

## Bon à savoir

- **Branche courante** : Git refuse de supprimer la branche sur laquelle tu te trouves, ou une branche ouverte dans un autre worktree. Les autres sont quand même supprimées. Si elle est `[gone]`, fais d’abord un `git switch main`, puis relance.
- **Branche supprimée par erreur** : pour chaque branche, Git affiche son dernier commit (`Deleted branch feat/old-stuff (was a1b2c3d).`). Les commits ne disparaissent pas tout de suite : on recrée la branche avec ce commit. Si le hash n’est plus à l’écran, `git reflog` liste les derniers commits sur lesquels tu t’es trouvé.

  ```bash vars="branche=feat/old-stuff; commit=a1b2c3d"
  $ git branch <branche> <commit>
  ```

- **`main` ou `master`** : dans les commandes ci-dessus, remplace `main` par le nom de ta branche principale.

## Récap

| Besoin | Commande |
| --- | --- |
| Nettoyer les refs distantes | `git fetch --prune` |
| Voir l’état des upstreams | `git branch -vv` |
| Voir l’état de suivi des branches | `git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads` |
| Branches déjà mergées dans `main` | `git branch --merged main` |
| Supprimer une branche (sûr) | `git branch -d <branche>` |
| Supprimer une branche (forcé) | `git branch -D <branche>` |
| Supprimer une branche distante | `git push origin --delete <branche>` |
| Recréer une branche supprimée | `git branch <branche> <commit>` |
| Prune automatique | `git config --global fetch.prune true` |
| Upstream auto au premier push | `git config --global push.autoSetupRemote true` |

[^upstream]: L’**upstream** est la branche distante que suit une branche locale, par exemple `origin/ma-branche` pour `ma-branche`. C’est à elle que `git status` compare ta branche (« ahead », « behind »), et c’est elle que `git pull` récupère par défaut.

[^worktree]: Un **worktree** est un dossier de travail supplémentaire rattaché au même dépôt (`git worktree add`), avec sa propre branche ouverte.

[^squash]: Un **squash merge** regroupe tous les commits de la branche en un seul nouveau commit sur `main` ; un **rebase merge** recopie les commits un par un sur `main`. Dans les deux cas, ce sont de nouveaux commits, pas ceux de ta branche.
