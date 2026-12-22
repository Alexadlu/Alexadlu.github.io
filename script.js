(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const menu = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  const narrow = window.matchMedia('(max-width: 700px)');
  if (menu && nav) {
    function closeMenu() {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded','false');
      menu.textContent = '菜单';
      menu.setAttribute('aria-label','打开导航');
    }
    function updateMenu() {
      menu.hidden = !narrow.matches;
      closeMenu();
    }
    menu.addEventListener('click',() => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'关闭导航':'打开导航');
      menu.textContent = open?'关闭':'菜单';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e => { if(e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
    if (narrow.addEventListener) narrow.addEventListener('change', updateMenu);
    else if (narrow.addListener) narrow.addListener(updateMenu);
    updateMenu();
  }
  const tools = document.getElementById('publicationTools');
  const search = document.getElementById('paperSearch');
  const count = document.getElementById('resultCount');
  const empty = document.getElementById('emptyState');
  const papers = Array.from(document.querySelectorAll('.publication'));
  const groups = Array.from(document.querySelectorAll('.year-group'));
  if (!tools || !search || !count || !empty || !papers.length) return;
  const buttons = Array.from(tools.querySelectorAll('.filter-button'));
  let year = 'all';
  const normalize = value => value.toLocaleLowerCase().replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim();
  function update() {
    const query = normalize(search.value).split(' ').filter(Boolean);
    let visible = 0;
    papers.forEach(paper => {
      const paperYear = paper.dataset.year;
      const matchesYear = year === 'all' || year === paperYear || (year === 'earlier' && Number(paperYear) <= 2024);
      const corpus = normalize(paper.textContent);
      const matchesQuery = query.every(term => corpus.includes(term));
      paper.hidden = !(matchesYear && matchesQuery);
      if (!paper.hidden) visible++;
    });
    groups.forEach(group => { group.hidden = !Array.from(group.querySelectorAll('.publication')).some(p => !p.hidden); });
    buttons.forEach(button => {
      const selected = button.dataset.year === year;
      button.classList.toggle('active',selected);
      button.setAttribute('aria-pressed',String(selected));
    });
    count.textContent = '显示 ' + visible + ' 篇论文';
    empty.hidden = visible !== 0;
  }
  buttons.forEach(button => button.addEventListener('click',()=> { year=button.dataset.year; update(); }));
  search.addEventListener('input',update);
  tools.hidden=false;
  update();
})();
