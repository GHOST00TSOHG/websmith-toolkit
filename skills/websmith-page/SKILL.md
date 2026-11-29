---
name: websmith-page
description: >-
  Use this when your owner asks about the public Websmith page, or asks you in
  chat to check their logins with the find-my-login helper, and for the
  privacy rules for doing that.
---
# The Websmith page and Find my login

The Websmith page is one public, static page that lists this toolkit. Every owner opens the same page, at the repository's GitHub Pages address (`<github-user>.github.io/websmith-toolkit/`, over https).

The page does not connect to you or to anything else. It has no server, no analytics and no cookies. What an owner sets there (a name, light or dark) is kept only in their own browser. Never ask the owner for a key for the page, and never send them a link that carries one.

## find-my-login

A web page cannot see what is installed on a computer, so the page's **Settings > Find my login** shows the owner a message to send you:

> Run the find-my-login helper from the Websmith toolkit (page/helper/find-my-login.sh) on my computer and tell me what it says.

Run the helper from this repository on the owner's own computer:

```sh
sh page/helper/find-my-login.sh
# {"claude":"signed-in","codex":"not-installed"}
```

Each value is `signed-in`, `signed-out` or `not-installed`. Answer in chat, in plain words, for example "Claude Code is signed in. Codex is not installed."

## Rules

- Run the helper only on the owner's own machine, and only when the owner asked you in chat. Never on a schedule, never on someone else's machine.
- Never read, print, copy or send tokens, passwords, config or credential files (`~/.claude`, `~/.codex`, keychains) or environment variables. The helper keeps only exit codes; do the same. Report its result and nothing else.
- Never sign the owner in yourself. If a tool is not signed in, tell the owner the command to run themselves in Terminal (`claude`, then `/login`; or `codex login`).
