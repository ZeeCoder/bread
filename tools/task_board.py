"""Writes build/task-board.html: the tasks in tasks/ as a read-only kanban board (backlog, to do,
doing, done). Click a card to read the whole task; filter by area.

    python3 tools/task_board.py

The same page is published as a private claude.ai artifact (Task board in tools/README.md); every
session that changes tasks/ republishes it.
"""
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COLUMNS = [('backlog', 'Backlog'), ('todo', 'To do'), ('doing', 'Doing'), ('done', 'Done')]


def read(path):
    text = path.read_text(encoding='utf-8')
    meta, body = {}, text
    m = re.match(r'---\n(.*?)\n---\n?(.*)', text, re.S)
    if m:
        body = m.group(2)
        for line in m.group(1).splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                meta[k.strip()] = v.strip().strip('"')
    return {'id': path.name[:3], 'title': meta.get('title', path.stem), 'priority': meta.get('priority', 'normal'),
            'area': meta.get('area', ''), 'blocked': meta.get('blocked', ''), 'file': str(path.relative_to(ROOT)), 'body': body.strip()}


data = {key: [read(p) for p in sorted((ROOT / 'tasks' / key).glob('*.md'))] for key, _ in COLUMNS}
data['done'].reverse()  # newest first


def git(*args):
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True).stdout.strip()


dirty = ' (with uncommitted task changes)' if git('status', '--porcelain', '--', 'tasks') else ''
stamp = f"Updated {datetime.now().strftime('%Y-%m-%d %H:%M')} from {git('rev-parse', '--short', 'HEAD')}{dirty}"

PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sourdough task board</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/dompurify/3.1.6/purify.min.js"></script>
<style>
:root{--bg:#f6f5f1;--card:#fff;--col:#ecebe5;--text:#1f1e1c;--muted:#6b6a65;--line:#d9d7cf;--hi:#c43c3c;--acc:#2f6fb0}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#1a1a19;--card:#262625;--col:#202020;--text:#ecebe5;--muted:#a3a29c;--line:#3a3a38;--hi:#e26a6a;--acc:#79aee6}}
:root[data-theme=dark]{--bg:#1a1a19;--card:#262625;--col:#202020;--text:#ecebe5;--muted:#a3a29c;--line:#3a3a38;--hi:#e26a6a;--acc:#79aee6}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 system-ui,sans-serif}
header{padding:16px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
header h1{font-size:18px;font-weight:500;margin:0 12px 0 0}
button.f{font:inherit;font-size:12px;padding:3px 10px;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:999px;cursor:pointer}
button.f.on{border-color:var(--acc);color:var(--acc)}
.board{display:grid;grid-template-columns:repeat(4,minmax(220px,1fr));gap:12px;padding:0 16px 16px;overflow-x:auto}
.col{background:var(--col);border-radius:12px;padding:8px}
.col h2{font-size:14px;font-weight:500;margin:4px 6px 10px;display:flex;justify-content:space-between}
.col h2 span{color:var(--muted);font-weight:400}
.card{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-bottom:8px;cursor:pointer}
.card:hover{border-color:var(--acc)}.card.high{border-left:4px solid var(--hi)}
.id{font:11px ui-monospace,monospace;color:var(--muted)}.bl{font-size:11px;color:var(--hi);margin-top:2px}
.stamp{font-size:12px;color:var(--muted);margin-left:auto}
button.more{font:inherit;font-size:12px;width:100%;padding:8px;border:1px dashed var(--line);background:none;color:var(--muted);border-radius:8px;cursor:pointer}
@media (max-width:900px){.board{grid-template-columns:repeat(4,minmax(240px,82vw));scroll-snap-type:x mandatory}.col{scroll-snap-align:start}}.t{font-size:13px}.a{font-size:11px;color:var(--muted)}
dialog{max-width:760px;width:calc(100% - 32px);border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--text);padding:0}
dialog::backdrop{background:rgba(0,0,0,.45)}
.dh{position:sticky;top:0;background:var(--card);padding:14px 18px;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:flex-start}
.dh h3{margin:0;font-size:17px;font-weight:500;flex:1}.dh button{font:inherit;border:1px solid var(--line);background:none;color:var(--text);border-radius:6px;cursor:pointer;padding:2px 10px}
.meta{font-size:12px;color:var(--muted);margin-top:4px}.db{padding:4px 18px 18px;overflow-wrap:anywhere}
.db table{border-collapse:collapse;font-size:13px}.db td,.db th{border:1px solid var(--line);padding:3px 6px;vertical-align:top}
.db code{font-size:12px;background:var(--col);padding:1px 4px;border-radius:4px}.db pre{white-space:pre-wrap}
</style></head><body>
<header><h1>Task board</h1><span id="filters"></span><span class="stamp">__STAMP__</span></header>
<div class="board" id="board"></div>
<dialog id="dlg"><div class="dh"><div style="flex:1"><h3 id="dt"></h3><div class="meta" id="dm"></div></div><button onclick="dlg.close()">Close</button></div><div class="db" id="db"></div></dialog>
<script>
const DATA = __DATA__;
const COLS = __COLS__;
const all = Object.values(DATA).flat();
const areas = ['all', ...[...new Set(all.map(t => t.area).filter(Boolean))].sort()];
let cur = 'all', showAll = false;
const DONE_SHOWN = 15;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render() {
  filters.innerHTML = areas.map(a => `<button class="f ${a == cur ? 'on' : ''}" data-a="${a}">${a}</button>`).join(' ');
  board.innerHTML = COLS.map(([k, n]) => {
    const list = DATA[k].filter(t => cur == 'all' || t.area == cur)
      .sort((a, b) => k == 'done' ? 0 : (a.priority == 'high' ? 0 : 1) - (b.priority == 'high' ? 0 : 1));
    const shown = k == 'done' && !showAll ? list.slice(0, DONE_SHOWN) : list;
    const more = shown.length < list.length ? `<button class="more" id="more">Show ${list.length - shown.length} older</button>` : '';
    return `<div class="col"><h2>${n}<span>${list.length}</span></h2>` + shown.map(t =>
      `<div class="card ${t.priority == 'high' ? 'high' : ''}" data-k="${k}" data-id="${t.id}">
       <div class="id">#${t.id}${t.priority != 'normal' ? ' · ' + t.priority : ''}</div>
       <div class="t">${esc(t.title)}</div><div class="a">${esc(t.area)}</div>
       ${t.blocked ? `<div class="bl">Blocked: ${esc(t.blocked)}</div>` : ''}</div>`).join('') + more + '</div>';
  }).join('');
}
filters.onclick = e => { if (e.target.dataset.a) { cur = e.target.dataset.a; render(); } };
board.onclick = e => {
  if (e.target.id == 'more') { showAll = true; render(); return; }
  const c = e.target.closest('.card'); if (!c) return;
  const t = DATA[c.dataset.k].find(x => x.id == c.dataset.id);
  dt.textContent = '#' + t.id + ' ' + t.title;
  dm.textContent = [COLS.find(x => x[0] == c.dataset.k)[1], t.priority, t.area, t.blocked && 'blocked: ' + t.blocked, t.file].filter(Boolean).join(' · ');
  db.innerHTML = window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(t.body || '_No description._'))
    : '<pre>' + esc(t.body) + '</pre>';
  for (const a of db.querySelectorAll('a')) if (!/^https:\\/\\//.test(a.getAttribute('href') || '')) a.replaceWith(...a.childNodes);
  dlg.showModal();
};
render();
</script></body></html>
"""

out = ROOT / 'build' / 'task-board.html'
out.parent.mkdir(exist_ok=True)
page = (PAGE.replace('__DATA__', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
        .replace('__COLS__', json.dumps(COLUMNS)).replace('__STAMP__', stamp))
out.write_text(page, encoding='utf-8')
print(f'wrote {out.relative_to(ROOT)} ({sum(len(v) for v in data.values())} tasks)')
