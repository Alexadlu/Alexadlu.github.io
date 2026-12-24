(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const nav = $('#nav'), menu = $('#menu'), lang = $('#lang');
  const papers = all('.publication'), groups = all('.year-group');
  const years = all('.years button'), search = $('#query');
  const viewer = $('#viewer'), image = $('#large');
  let en = false, year = 'all', current = null;
  const normalize = s => s.toLowerCase().normalize('NFKC').replace(/[\s‐‑–—-]+/g,' ').trim();
  const index = papers.map(p => normalize(p.id.slice(6) + ' ' + p.textContent));
  const visible = () => papers.filter(p => !p.hidden);
  function filter() {
    const terms = normalize(search.value).split(' ').filter(Boolean);
    papers.forEach((p,i) => {
      const y = p.dataset.year;
      p.hidden = !((year === 'all' || y === year || (year === 'earlier' && +y <= 2024))
        && terms.every(t => index[i].includes(t) || index[i].replaceAll(' ','').includes(t)));
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.publication:not([hidden])'); });
    years.forEach(b => b.setAttribute('aria-pressed',String(year === b.dataset.year)));
    const n = visible().length;
    $('#count').textContent = en ? n + (n === 1 ? ' publication' : ' publications') : '显示 ' + n + ' 篇论文';
    $('#empty').hidden = n > 0;
  }
  function reset() { search.value = ''; year = 'all'; filter(); }
  function follow(id) {
    const target = document.getElementById(id);
    if (target && target.classList.contains('publication') && target.hidden) reset();
  }
  all('.detail a').forEach(a => a.addEventListener('click', () => follow(a.hash.slice(1))));
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (!id.startsWith('paper-')) return;
    follow(id);
    document.getElementById(id)?.scrollIntoView({block:'start'});
  });
  years.forEach(b => b.addEventListener('click', () => { year = b.dataset.year; filter(); }));
  search.addEventListener('input',filter);
  $('#reset').addEventListener('click',() => { reset(); search.focus(); });
  $('.tools').hidden = false;
  function language(english) {
    en = english;
    root.lang = en ? 'en' : 'zh-CN';
    document.title = en ? 'Andong Lu | Anhui University' : '鹿安东 | Andong Lu — 安徽大学';
    search.placeholder = en ? 'Title, author or keyword' : '检索论文、作者或关键词';
    search.setAttribute('aria-label',search.placeholder);
    lang.setAttribute('aria-label',en ? '切换到中文' : 'Switch to English');
    menu.setAttribute('aria-label',en ? 'Menu' : '菜单');
    filter();
  }
  lang.addEventListener('click', () => {
    language(!en);
    try { localStorage.setItem('profile-language',root.lang); } catch {}
  });
  let startEnglish = false;
  try { startEnglish = localStorage.getItem('profile-language') === 'en'; } catch {}
  language(startEnglish);
  lang.hidden = false;
  function toggle(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',() => toggle(!nav.classList.contains('open')));
  document.addEventListener('click',e => { if (!menu.contains(e.target)) toggle(false); });
  window.addEventListener('resize',() => { if (window.innerWidth > 820) toggle(false); });
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); }
  });
  menu.hidden = false;
  root.classList.add('js');
  const links = all('#nav a');
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  function highlight() {
    let selected = 0;
    sections.forEach((s,i) => { if (s.getBoundingClientRect().top < 145) selected = i; });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) selected = sections.length - 1;
    links.forEach((a,i) => {
      if (i === selected) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let queued = false;
  window.addEventListener('scroll', () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => { highlight(); queued = false; });
    }
  }, {passive:true});
  highlight();
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const illustrated = papers.filter(p => p.querySelector('.publication-media img'));
  const gallery = () => illustrated.filter(p => !p.hidden);
  function show(p) {
    current = p;
    const list = gallery();
    const thumb = p.querySelector('.publication-media img');
    const [title, label] = thumb.alt.split(' · ');
    image.alt = thumb.alt;
    const full = thumb.closest('a').href;
    image.src = full;
    $('#original').href = full;
    $('#caption').textContent = title + ' · ' + label.split(' / ')[en ? 1 : 0] + '   (' + (list.indexOf(p)+1) + '/' + list.length + ')';
    $('#next').disabled = $('#prev').disabled = list.length < 2;
    if (!viewer.open) viewer.showModal();
  }
  function step(delta) {
    const list = gallery();
    if (list.length) show(list[(list.indexOf(current) + delta + list.length) % list.length]);
  }
  illustrated.forEach(p => p.querySelector('.publication-media a').addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault(); show(p);
  }));
  $('#close').addEventListener('click',() => viewer.close());
  $('#prev').addEventListener('click',() => step(-1));
  $('#next').addEventListener('click',() => step(1));
  viewer.addEventListener('keydown',e => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  viewer.addEventListener('click',e => { if (e.target === viewer) viewer.close(); });
  let start;
  image.addEventListener('touchstart',e => { start = e.touches.length === 1 ? e.touches[0] : null; },{passive:true});
  image.addEventListener('touchend',e => {
    if (!start || e.touches.length || (window.visualViewport?.scale ?? 1) > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2*Math.abs(dy)) step(dx < 0 ? 1 : -1);
    start = null;
  },{passive:true});
})();

(() => {
  const section = document.getElementById('visits');
  if (!section || location.hostname !== 'alexadlu.github.io' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  // Only a broad region code leaves the browser. Skip ambiguous ocean and UTC zones.
  function region(zone) {
    const [area, city] = zone.split('/');
    if (area === 'America') {
      if (/^(Argentina|Araguaina|Asuncion|Bahia|Belem|Boa_Vista|Bogota|Buenos_Aires|Campo_Grande|Caracas|Catamarca|Cayenne|Cordoba|Coyhaique|Cuiaba|Eirunepe|Fortaleza|Guayaquil|Guyana|Jujuy|La_Paz|Lima|Maceio|Manaus|Mendoza|Montevideo|Noronha|Paramaribo|Porto_Velho|Punta_Arenas|Recife|Rio_Branco|Santarem|Santiago|Sao_Paulo)$/.test(city)) return 'sa';
      return 'na';
    }
    if (area === 'Pacific' && /^(Honolulu|Johnston|Midway)$/.test(city)) return 'na';
    if (area === 'Pacific' && /^(Galapagos|Easter)$/.test(city)) return 'sa';
    return ({Europe:'eu', Africa:'af', Asia:'as', Australia:'oc', Pacific:'oc'})[area];
  }
  function counter(key, label, title) {
    const link = document.createElement('a');
    const badge = document.createElement('img');
    link.href = 'https://hits.sh/' + key + '/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    badge.referrerPolicy = 'no-referrer';
    badge.alt = title;
    badge.addEventListener('load', () => {
      link.append(badge);
      section.querySelector('.traffic-counts').append(link);
      section.hidden = false;
    }, {once:true});
    badge.src = 'https://hits.sh/' + key + '.svg?style=flat-square&color=08645f&labelColor=27464b&label=' + encodeURIComponent(label);
  }
  counter('alexadlu.github.io', 'Page views', '累计浏览量 / Total page views');
  const key = region(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  const active = section.querySelector('[data-zone="' + key + '"]');
  if (!active) return;
  active.classList.add('current');
  counter('alexadlu.github.io/zone-' + key, active.querySelector('[lang=en]').textContent,
    active.querySelector('[lang=zh]').textContent + ' · ' + active.querySelector('[lang=en]').textContent);
})();
