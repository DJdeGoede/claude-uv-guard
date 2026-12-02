import { expect, test } from 'claude-code/testing'

import { findBlocked } from '../hooks/register'

test('pip and poetry are blocked, in any position', () => {
  for (const cmd of [
    'pip install requests',
    'pip3 install -r requirements.txt',
    'python -m pip install x',
    'python3.12 -m pip install x',
    '.venv/bin/pip install x',
    'cd bookcli && pip install -e .',
    'poetry add typer',
    'poetry install',
    'FOO=1 poetry run pytest',
    "cat > x <<'EOF'\nhello\nEOF\npip install x",
  ]) {
    expect(findBlocked(cmd)).toBeDefined()
  }
})

test('uv and lookalikes pass', () => {
  for (const cmd of [
    'uv pip install requests',
    'uv add typer',
    'uv run pytest',
    'grep pip pyproject.toml',
    'echo "use poetry"',
    'ls pipeline/',
    'git commit -m "drop poetry"',
    "git commit -m 'switch from pip\nto uv'",
    "cat > README.md <<'EOF'\n| `pip install x` | `uv add x` |\npoetry install\nEOF\necho done",
    'cat <<EOF\npip install x\nEOF',
  ]) {
    expect(findBlocked(cmd)).toBeUndefined()
  }
})

test('the suggestion names the uv command', () => {
  expect(findBlocked('poetry install')).toContain('uv sync')
  expect(findBlocked('pip uninstall x')).toContain('uv remove')
})

test('a blocked call is denied and an allowed one runs', async ($, on) => {
  on('tool.call', () => ({ result: {} }))
  on('ui.toast', () => ({ value: undefined }))
  const blocked = await $.tool.call({ tool: 'Bash', command: 'pip install x' })
  expect(blocked.deny).toContain('uv')
  const allowed = await $.tool.call({ tool: 'Bash', command: 'uv add x' })
  expect(allowed.deny).toBeUndefined()
})
