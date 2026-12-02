# uv-guard

A Claude Code mod for people who manage Python with [uv](https://docs.astral.sh/uv/). When Claude tries to run `pip` or `poetry` in Bash, the mod blocks the command, shows a toast, and tells Claude which uv command to use instead, so Claude reruns it the uv way.

| Blocked | Suggested |
|---|---|
| `pip install x` | `uv add x`, `uv add -r requirements.txt`, or `uv pip install` |
| `pip uninstall x` | `uv remove x` |
| `poetry install` | `uv sync` |
| `poetry add` / `remove` / `lock` / `run` | `uv add` / `remove` / `lock` / `run` |

It catches `pip3`, `python -m pip`, `.venv/bin/pip`, and pip or poetry anywhere in a chain such as `cd x && pip install …`. `uv pip …`, harmless mentions like `grep pip`, and text inside quotes or heredocs (commit messages, file contents) pass. A command hidden inside a quoted string, such as `bash -c "pip install x"`, is not caught. If the guard itself fails, the command runs.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install uv-guard --marketplace DJdeGoede/claude-uv-guard
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install uv-guard --marketplace DJdeGoede/claude-uv-guard
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `DJdeGoede/claude-uv-guard`, then Add plugin.
