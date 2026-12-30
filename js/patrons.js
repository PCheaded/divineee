(function() {
  // Список меценатов. rank: 'dost' | 'plain'
  // dost — «Достопочтенная» / «Достопочтенный», plain — без приставки.
  const PATRONS = [
    { name: 'Верфольфик', rank: 'dost',  gender: 'f' },
    { name: 'Нико',       rank: 'dost',  gender: 'm' },
    { name: 'Ринат',      rank: 'dost',  gender: 'm' },
    { name: 'Лодбер',     rank: 'dost',  gender: 'm' }
  ];

  const listEl = document.getElementById('patronsList');
  if (!listEl) return;

  function rankPrefix(p) {
    if (p.rank !== 'dost') return '';
    return p.gender === 'f' ? 'Достопочтенная' : 'Достопочтенный';
  }

  listEl.innerHTML = '';

  PATRONS.forEach(p => {
    const li = document.createElement('li');
    li.className = 'patrons-item' + (p.rank === 'dost' ? ' dost' : '');

    const prefix = rankPrefix(p);
    if (prefix) {
      const rank = document.createElement('span');
      rank.className = 'patrons-rank';
      rank.textContent = prefix;
      li.appendChild(rank);
    }

    const name = document.createElement('span');
    name.className = 'patrons-name';
    name.textContent = p.name;
    li.appendChild(name);

    listEl.appendChild(li);
  });
})();
