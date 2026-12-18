const $ = id => document.getElementById(id);
const result = $('result');
const notice = text => $('status').textContent = text;
function add(tag, text, parent = result) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
const urls = [];
function save(name, data, parent = result) {
  const link = add('a', 'Save ' + name, parent);
  link.download = name;
  link.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], {
    type: 'application/octet-stream'
  }));
  urls.push(link.href);
}
function reset() {
  urls.splice(0).forEach(url => URL.revokeObjectURL(url));
  result.replaceChildren();
  notice('');
}
function files(id) {
  const list = Array.from($(id).files);
  if (!list.length) throw Error('Choose ' + $(id).parentElement.firstChild.textContent.trim().toLowerCase() + ' first.');
  return list;
}
function rows(title, items) {
  if (title) add('h2', title);
  if (!items.length) return;
  const search = add('input', '');
  search.type = 'search';
  search.placeholder = 'Filter results';
  search.setAttribute('aria-label', 'Filter results');
  const list = add('div', '');
  list.id = 'list';
  function draw() {
    const q = search.value.toLowerCase();
    list.replaceChildren();
    const matches = items.filter(([label, info]) => !q || (label + ' ' + info).toLowerCase().includes(q));
    add('p', 'Matches · ' + matches.length.toLocaleString(), list);
    let shown = 0;
    const more = add('button', 'Show more', list);
    function page() {
      for (const [label, info, content] of matches.slice(shown, shown + 80)) {
        const row = add(content != null ? 'details' : 'article', '', list);
        add(content != null ? 'summary' : 'strong', label, row);
        if (info) add('p', info, row);
        if (content != null) row.ontoggle = () => {
          if (row.open && !row.querySelector('pre')) add('pre', typeof content === 'function' ? content() : content, row);
        };
      }
      shown += 80;
      list.append(more);
      more.hidden = shown >= matches.length;
    }
    more.onclick = page;
    page();
  }
  search.oninput = draw;
  draw();
}
async function post(data) {
  const response = await fetch('run', {
    method: 'POST',
    headers: {
      'X-Local-Tool': '1'
    },
    body: data
  });
  const value = await response.json();
  if (!response.ok) throw Error(value.error);
  return value;
}
const form = $('form');
form.oninput = reset;
form.onsubmit = async event => {
  event.preventDefault();
  reset();
  const controls = [...form.elements];
  controls.forEach(el => el.disabled = true);
  notice('Working…');
  try {
    await run();
    notice('Done');
  } catch (e) {
    notice(e.message || 'Could not read that file. Try opening it again.');
  } finally {
    controls.forEach(el => el.disabled = false);
  }
};
function compare(a, b) {
  const changes = [];
  function group(list, key, value) {
    const map = new Map();
    for (const item of list) {
      const k = key(item);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(value(item));
    }
    return map;
  }
  const byObject = data => group(data.objects, o => o.path + ' · ' + o.class, o => JSON.stringify([o.scriptHash, Object.entries(o.properties).sort(([x], [y]) => x < y ? -1 : x > y ? 1 : 0)]));
  const byColumn = data => group(data.columns, c => c.class + '.' + c.property, c => c.type + ':' + c.sha256);
  for (const [fn, column] of [[byObject, false], [byColumn, true]]) {
    const left = fn(a),
      right = fn(b);
    for (const key of new Set([...left.keys(), ...right.keys()])) {
      const old = left.get(key) || [],
        now = right.get(key) || [];
      if (JSON.stringify(old.sort()) === JSON.stringify(now.sort())) continue;
      let what = !old.length ? 'Added' : !now.length ? 'Removed' : 'Changed';
      if (column) what = 'Raw property column · ' + what;else if (old.length === 1 && now.length === 1) {
        const [s, p] = JSON.parse(old[0]),
          [t, q] = JSON.parse(now[0]);
        const x = new Map(p),
          y = new Map(q);
        const names = [...new Set([...x.keys(), ...y.keys()])].filter(k => JSON.stringify(x.get(k)) !== JSON.stringify(y.get(k)));
        if (s !== t) names.unshift('Script source');
        what = names.join(', ');
      } else if (old.length > 1 || now.length > 1) what += ' · ' + old.length + ' → ' + now.length + ' objects';
      changes.push([key, what]);
    }
  }
  return changes;
}
async function run() {
  const x = files('before')[0],
    y = files('after')[0];
  notice('Reading earlier build…');
  const a = await post(x);
  notice('Reading later build…');
  const b = await post(y);
  const changes = compare(a, b);
  add('p', a.sha256 === b.sha256 ? 'The files are byte-for-byte identical.' : 'The files differ. Renames appear as removals and additions. Raw columns can also change when Studio reorders objects.');
  save('changes.json', {
    before: a.sha256,
    after: b.sha256,
    changes
  });
  rows(changes.length + ' differences in the fields checked', changes);
}

$('quit').onclick = async () => {
  if ($('run').disabled) return notice('Wait for the current job to finish.');
  try {
    const response = await fetch('quit',{method:'POST',headers:{'X-Local-Tool':'1'}});
    if (!response.ok) return notice('Please try again in a moment.');
    reset();
    document.querySelector('main').textContent = 'Closed. You can close this tab now.';
  } catch {
    notice('Check the app window. If it is still open, press Ctrl+C there.');
  }
};
