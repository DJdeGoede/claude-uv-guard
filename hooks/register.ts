import type { Register } from 'claude-code'

const PREFIX = String.raw`^(?:\w+=\S*\s+)*(?:sudo\s+)?(?:\S*\/)?`
const PIP = new RegExp(PREFIX + String.raw`(?:python[\d.]*\s+-m\s+)?pip[\d.]*(?:\s+(\S+)|$)`)
const POETRY = new RegExp(PREFIX + String.raw`poetry(?:\s+(\S+)|$)`)

const PIP_TO_UV: Record<string, string> = {
  install: '`uv add <pkg>` in a project, `uv add -r requirements.txt` for a requirements file, or `uv pip install` for a bare venv',
  uninstall: '`uv remove <pkg>` (or `uv pip uninstall`)',
  freeze: '`uv pip freeze` (or `uv export` for a lockfile export)',
  list: '`uv pip list` (or `uv tree`)',
  show: '`uv pip show`',
}

const POETRY_TO_UV: Record<string, string> = {
  add: '`uv add`',
  remove: '`uv remove`',
  install: '`uv sync`',
  lock: '`uv lock`',
  run: '`uv run`',
  update: '`uv lock --upgrade` then `uv sync`',
  init: '`uv init`',
  build: '`uv build`',
  publish: '`uv publish`',
  show: '`uv tree`',
}

// Heredoc bodies and quoted strings are data (file contents, commit messages), not commands.
function stripData(command: string): string {
  return command
    .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\n|$)/g, '\n')
    .replace(/'[^']*'/g, "''")
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
}

export function findBlocked(command: string): string | undefined {
  for (const segment of stripData(command).split(/&&|\|\||[;|\n]|\$\(|`/)) {
    const part = segment.trim()

    const pip = PIP.exec(part)
    if (pip) {
      const sub = pip[1] ?? ''
      return `pip: use ${PIP_TO_UV[sub] ?? (sub ? '`uv pip ' + sub + '`' : '`uv pip`') + ' or `uv add`'} instead`
    }

    const poetry = POETRY.exec(part)
    if (poetry) {
      const sub = poetry[1] ?? ''
      return `poetry: use ${POETRY_TO_UV[sub] ?? 'the uv equivalent (`uv add`, `uv sync`, `uv run`)'} instead`
    }
  }
  return undefined
}

export const register: Register = on => {
  on('tool.call', { tool: 'Bash' }, ($, e, next) => {
    const blocked = findBlocked(e.command)
    if (blocked === undefined) {
      return next(e)
    }
    $.ui.toast(`uv-guard blocked ${blocked.split(':')[0]}`)
    return {
      deny: `${$.plugin.name}: this user manages Python with uv, never pip or poetry. Blocked ${blocked}. Rerun the command with uv.`,
    }
  }).catch(($, e, next) => next(e))
}
