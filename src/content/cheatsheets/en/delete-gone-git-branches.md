---
title: Delete local Git branches gone from the remote
description: The commands to delete local branches whose remote branch was deleted, and what to do with the ones that stay.
lang: en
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

A PR gets merged, the branch is deleted on GitHub… but it is still in `git branch`. A few weeks later, you have a list of dead branches. Here is how to clean them up, and why some branches won’t go.

## With bash or zsh (Linux, macOS, WSL)

Three steps, explained below in [How it works](#how-it-works).

**1. Update the list of remote branches.** Local branches whose remote branch was deleted are then marked `[gone]`.

```bash
$ git fetch --prune
```

**2. See the branches that will be deleted** (optional). The command prints the branches marked `[gone]`, without deleting anything.

```bash
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
  awk '$2 == "[gone]" {print $1}'
```

**3. Delete them.** It is the command from step 2, with one more line: `xargs git branch -D` deletes each branch in the list.

```bash
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
  awk '$2 == "[gone]" {print $1}' |
  xargs -r git branch -D
```

## How it works

### 1. `git fetch --prune`

A plain `git fetch` never removes the remote references (`origin/my-branch`) that disappeared from the remote. With `--prune` (or `-p`), Git deletes them locally.

As a result, every local branch that tracked one of those references gets its upstream[^upstream] marked **`gone`**:

```console title="terminal"
$ git branch -vv
  feat/old-stuff a1b2c3d [origin/feat/old-stuff: gone] feat: old stuff
* main           d4e5f6a [origin/main] chore: latest
```

### 2. List the `[gone]` branches

You could run `git branch -vv | grep ': gone]'`, but parsing that output is fragile:

- the current branch starts with `*`, branches open in another worktree[^worktree] with `+`;
- a commit message containing `: gone]` gives a false positive;
- the format is made for humans, not for scripts.

`git for-each-ref` is made for this: you pick exactly the fields to print. `%(refname:lstrip=2)` gives the branch name without the `refs/heads/` prefix (`%(refname:short)` would add `heads/` in front of it if a tag had the same name, and `git branch -D` would no longer find the branch).

```console title="terminal"
$ git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads
feat/old-stuff [gone]
feat/wip [ahead 2]
main
```

`%(upstream:track)` is `[gone]` when the upstream has disappeared, `[ahead 2]`, `[behind 1]` or `[ahead 2, behind 1]` when the branch is ahead of it or behind it, and nothing at all when it is up to date **or** has no upstream.

### 3. Delete

`awk` keeps the name of the branches whose second field is exactly `[gone]`, then `xargs` passes them to `git branch -D`. The `-r` option skips running `git branch` when the list is empty.

## `-d` or `-D`?

- `git branch -d` refuses to delete a branch that Git does not consider merged.
- `git branch -D` deletes without checking.

The catch: with a **squash merge** or a **rebase merge**[^squash] (very common on GitHub and GitLab), your branch’s commits do not end up on `main` as they are. So Git considers it unmerged, and `-d` refuses:

```console title="terminal"
$ git branch -d feat/old-stuff
error: the branch 'feat/old-stuff' is not fully merged
```

Hence the `-D` in the command. If you prefer to play it safe, use `-d`: Git deletes what it can and prints an error for each branch it refuses, for you to check by hand.

## The trap: the branch that won’t go

You run the script, and yet one branch is still there:

```console title="terminal"
$ git branch -vv
  feat/home-feed 9f8e7d6 feat: home feed
* main           d4e5f6a [origin/main] chore: latest
```

Look closely: **nothing in brackets** for `feat/home-feed`. The branch has **no upstream**. Git does not know it matched a remote branch, so it cannot mark it `gone`, and the script skips it.

This typically happens when:

- the branch was pushed with `git push origin my-branch`, without `-u`;
- it was never pushed (created locally to try something, then forgotten).

Same result if the upstream shown is `[origin/main]`: the branch was created with `git switch -c feat/home-feed origin/main`, so it tracks `main`, which will never disappear.

### Diagnose

Is it already contained in `main`?

```bash
$ git branch --merged main
```

What does it have that `main` doesn’t?

```bash vars="branch=feat/home-feed"
$ git log main..<branch> --oneline
```

### Delete

- It shows up in `--merged main`, or the `git log` prints nothing: `git branch -d` deletes it safely.
- Otherwise, check that its content was merged some other way (squash, cherry-pick…), then delete it with `git branch -D`.

```bash vars="branch=feat/home-feed"
$ git branch -d <branch>
```

### It has an upstream, but not `gone`

If `git branch -vv` shows `[origin/feat/home-feed]` **without** `gone` right after a `git fetch --prune`, the branch still exists on the remote. To delete it there too:

```bash vars="branch=feat/home-feed"
$ git push origin --delete <branch>
```

## Never think about it again

**Automatic prune on every `fetch` and `pull`**:

```bash
$ git config --global fetch.prune true
```

**Upstream set automatically on the first `push`** (Git 2.37 or later):

```bash
$ git config --global push.autoSetupRemote true
```

This setting only applies to a `git push` **with no arguments**: `git push origin my-branch` still sets no upstream. Push a new branch with a plain `git push` (or `git push -u origin my-branch`).

**A `git-gone` command**

In your `~/.zshrc` or `~/.bashrc`:

```bash title="~/.zshrc"
git-gone() {
  git fetch --prune &&
    git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads |
    awk '$2 == "[gone]" {print $1}' |
    xargs -r git branch -D
}
```

Open a new terminal, then run `git-gone`.

## Good to know

- **Current branch**: Git refuses to delete the branch you are on, or a branch open in another worktree. The others are still deleted. If it is `[gone]`, run `git switch main` first, then run the command again.
- **Branch deleted by mistake**: for each branch, Git prints its last commit (`Deleted branch feat/old-stuff (was a1b2c3d).`). The commits do not disappear right away: recreate the branch from that commit. If the hash is no longer on screen, `git reflog` lists the last commits you were on.

  ```bash vars="branch=feat/old-stuff; commit=a1b2c3d"
  $ git branch <branch> <commit>
  ```

- **`main` or `master`**: in the commands above, replace `main` with the name of your main branch.

## Summary

| Need | Command |
| --- | --- |
| Clean up remote refs | `git fetch --prune` |
| See the state of upstreams | `git branch -vv` |
| See the tracking state of branches | `git for-each-ref --format '%(refname:lstrip=2) %(upstream:track)' refs/heads` |
| Branches already merged into `main` | `git branch --merged main` |
| Delete a branch (safe) | `git branch -d <branch>` |
| Delete a branch (forced) | `git branch -D <branch>` |
| Delete a remote branch | `git push origin --delete <branch>` |
| Recreate a deleted branch | `git branch <branch> <commit>` |
| Automatic prune | `git config --global fetch.prune true` |
| Auto upstream on first push | `git config --global push.autoSetupRemote true` |

[^upstream]: The **upstream** is the remote branch a local branch tracks, for example `origin/my-branch` for `my-branch`. It is what `git status` compares your branch with ("ahead", "behind"), and what `git pull` fetches by default.

[^worktree]: A **worktree** is an extra working folder attached to the same repository (`git worktree add`), with its own branch open.

[^squash]: A **squash merge** combines all the branch’s commits into one new commit on `main`; a **rebase merge** copies the commits one by one onto `main`. Either way, they are new commits, not your branch’s.
