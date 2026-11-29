# Tasks

A plain-file task list. One Markdown file per task; the folder a file sits in is its status.

```
tasks/
  backlog/  ideas and known issues, not planned yet
  todo/     planned next
  doing/    in progress (keep this short)
  done/     finished; kept for history
```

## Adding a task

Copy [`_template.md`](_template.md) into `backlog/` (or `todo/` if it's planned) as
`NNN-short-slug.md`, using the next free number (numbers never get reused, even after a task is
done). Fill in the front matter and a few lines on what and why.

## Changing status

Move the file: `git mv tasks/backlog/004-foo.md tasks/todo/`. When finishing, add a short
**Outcome** section saying what changed and where, then move it to `done/`.

After any change here, republish the task board artifact (Task board in
[`tools/README.md`](../tools/README.md)).

## Front matter

| Field      | Values                                                                |
| ---------- | --------------------------------------------------------------------- |
| `area`     | `calculator`, `ui`, `text`, `data`, `tooling`, `release`              |
| `priority` | `high`, `normal`, `low`                                               |
| `blocked`  | optional: what it is waiting on (a decision, another task: `see 005`) |

`calculator` covers the recipe maths and ingredients; `ui` the layout and styling; `text` the
translations; `data` storage, accounts and analytics; `release` Vercel and domains.

## Seeing what's open

```bash
grep -H '^title:' tasks/todo/*.md tasks/doing/*.md
grep -l '^area: calculator' tasks/backlog/*.md
python3 tools/task_board.py   # build/task-board.html: the tasks as a kanban board
```

Anything that is a note rather than work to do (findings, how things work) belongs in the docs
([`tools/README.md`](../tools/README.md), or [`AGENTS.md`](../AGENTS.md) for rules), not here.
