# Find my login helper

`find-my-login.sh` says whether Claude Code and Codex are signed in on your computer. A web page cannot see what is installed on your machine, so you ask your own Websmith bot in chat; it runs this script for you, on your computer, and tells you the answer.

```sh
sh page/helper/find-my-login.sh
# {"claude":"signed-in","codex":"not-installed"}
```

Each value is `signed-in`, `signed-out` or `not-installed`.

## What it does

- Checks whether the `claude` and `codex` commands exist.
- If one exists, runs `claude auth status` or `codex login status` with a 10-second limit.
- Throws away everything those commands print and keeps only the exit status (0 means signed in).
- Prints one JSON line. Nothing else.

## What it never does

- Read, print, copy or send tokens, passwords, config or credential files (`~/.claude`, `~/.codex`, keychains), or environment variables.
- Keep the commands' own output.
- Write files or make network calls of its own.
- Sign you in. Signing in is always something you do yourself in Terminal (`claude`, then `/login`; or `codex login`).

## When it runs

Only when you ask your bot in chat, and only on your own computer. **Settings > Find my login** on the Websmith page shows the message to send. Nothing is detected automatically. The bot rules are in `skills/websmith-page/SKILL.md`.

POSIX `sh`, for macOS and Linux.
