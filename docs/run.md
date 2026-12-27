# run

Runs one or more `package.json` scripts in parallel using a matrix strategy. Useful for lint, test, and type-check jobs.

## Inputs

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `commands` | `string` | Yes | &mdash; | JSON array of script names, e.g. `'["lint","test","types"]'` |
| `os` | `string` | No | `'["ubuntu-latest"]'` | JSON array of runner labels, e.g. `'["ubuntu-latest","windows-latest"]'` |
| `fail-fast` | `boolean` | No | `false` | Cancel remaining matrix jobs when one fails |

## Secrets

None.

## Usage

```yaml
name: CI

on:
  pull_request:

jobs:
  check:
    uses: bombshell-dev/automation/.github/workflows/run.yml@main
    with:
      commands: '["lint","test","types"]'
      os: '["ubuntu-latest","windows-latest"]'
```

Each command runs on each OS as a separate matrix job, so they execute in parallel.
