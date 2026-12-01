// Progressive enhancements. Every page works without this file.

const storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode etc. */ }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  },
};

// Sections whose lists are reference text, not steps to tick off.
const NOT_CHECKABLE = /^(description|notes?)$/i;

function setUpChecklists(body) {
  const key = `checked:${body.dataset.recipe}`;
  const saved = new Set(storage.get(key) || []);
  let section = '';
  let index = 0;
  const boxes = [];

  for (const el of body.children) {
    if (el.tagName === 'H2') { section = el.textContent.trim(); continue; }
    if (!/^(UL|OL)$/.test(el.tagName) || NOT_CHECKABLE.test(section)) continue;

    el.classList.add('checklist');
    for (const li of el.querySelectorAll(':scope > li')) {
      const id = `step-${index++}`;
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.id = id;
      box.checked = saved.has(id);

      const label = document.createElement('label');
      label.htmlFor = id;
      // Move the item's inline content into the label (nested lists stay put).
      while (li.firstChild && !/^(UL|OL|P)$/.test(li.firstChild.tagName || '')) {
        label.append(li.firstChild);
      }
      // Loose lists wrap text in <p>; unwrap the first one into the label.
      if (!label.textContent.trim() && li.firstElementChild?.tagName === 'P') {
        label.append(...li.firstElementChild.childNodes);
        li.firstElementChild.remove();
      }
      li.prepend(box, label);
      li.classList.toggle('done', box.checked);
      boxes.push(box);
    }
  }

  if (!boxes.length) return null;

  const save = () => storage.set(key, boxes.filter((b) => b.checked).map((b) => b.id));
  body.addEventListener('change', (e) => {
    if (e.target.type !== 'checkbox') return;
    e.target.closest('li').classList.toggle('done', e.target.checked);
    save();
  });

  return () => {
    for (const b of boxes) { b.checked = false; b.closest('li').classList.remove('done'); }
    storage.remove(key);
  };
}

function setUpWakeLock(button) {
  if (!('wakeLock' in navigator)) return;
  let lock = null;
  let wanted = false;

  const render = () => {
    button.setAttribute('aria-pressed', String(Boolean(lock)));
    button.querySelector('span').textContent = lock ? 'Screen stays on' : 'Keep screen on';
  };
  const acquire = async () => {
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; render(); });
    } catch { lock = null; }
    render();
  };

  button.hidden = false;
  button.addEventListener('click', async () => {
    wanted = !lock;
    if (wanted) await acquire(); else await lock.release();
  });
  // The browser drops the lock when the tab is hidden; take it back on return.
  document.addEventListener('visibilitychange', () => {
    if (wanted && !lock && document.visibilityState === 'visible') acquire();
  });
}

function setUpRecipe() {
  const body = document.querySelector('.recipe-body');
  const tools = document.querySelector('[data-cook-tools]');
  if (!body || !tools) return;

  const clear = setUpChecklists(body);
  const clearButton = tools.querySelector('[data-clear-checks]');
  if (clear) clearButton.addEventListener('click', clear);
  else clearButton.hidden = true;

  setUpWakeLock(tools.querySelector('[data-wake-lock]'));
  tools.hidden = [...tools.children].every((c) => c.hidden);
}

function setUpSearch() {
  const el = document.getElementById('search');
  if (!el || typeof PagefindUI === 'undefined') return;

  // Support ?q= (new) and ?s= (old Fuse.js search links).
  const params = new URLSearchParams(location.search);
  const query = params.get('q') || params.get('s');

  const ui = new PagefindUI({
    element: el,
    bundlePath: el.dataset.bundle,
    showImages: false,
    showSubResults: false,
    resetStyles: false,
    // Only pop the phone keyboard when there is nothing to show yet.
    autofocus: !query,
    translations: { placeholder: 'Search recipes…' },
  });

  if (query) ui.triggerSearch(query);
}

document.addEventListener('DOMContentLoaded', () => {
  setUpRecipe();
  setUpSearch();
});
