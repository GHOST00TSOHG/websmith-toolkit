# Find my login helper

`find-my-login.sh` says whether Claude Code and Codex are signed in on a computer. It is for the owner's own Websmith bot: when the owner asks in chat, the bot runs it on the owner's computer and tells them the answer.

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
- Sign anyone in. Signing in is always something the owner does themselves in Terminal (`claude`, then `/login`; or `codex login`).

## When it runs

Only when the owner asks the bot in chat, and only on the owner's own computer. Nothing is detected automatically. The bot rules are in `skills/websmith-page/SKILL.md`.

POSIX `sh`, for macOS and Linux.
