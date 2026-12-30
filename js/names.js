(function() {
  const STORAGE_KEY = 'divine_names_registry';

  let names = [];
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) names = JSON.parse(saved) || [];
  } catch (e) { names = []; }
  if (!Array.isArray(names)) names = [];

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(names)); } catch (e) {}
  }

  function normalize(name) {
    return String(name || '').trim();
  }

  function add(name) {
    const n = normalize(name);
    if (!n) return false;
    const lower = n.toLowerCase();
    if (names.some(x => x.toLowerCase() === lower)) return false;
    names.push(n);
    save();
    if (window.FooterLine) window.FooterLine.refresh();
    if (window.Finale && window.Finale._check) window.Finale._check();
    return true;
  }

  function getAll() { return names.slice(); }

  function has(name) {
    const lower = normalize(name).toLowerCase();
    return names.some(x => x.toLowerCase() === lower);
  }

  function clear() {
    names = [];
    save();
    if (window.FooterLine) window.FooterLine.refresh();
    if (window.Finale && window.Finale._check) window.Finale._check();
  }

  window.NamesRegistry = {
    add,
    getAll,
    has,
    clear
  };
})();