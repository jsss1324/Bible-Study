import { button, el, link } from './dom.ts';
import { chapters, groups, bskGenesis, type StoryGroup } from './data/chapters.ts';
import { chapterSections, readRoute, routeTo, sectionLabel, verseInSection, type Route } from './core.ts';
import { parseCorpus, type Corpus, type Verse } from './scripture.ts';
import { researchNotes } from './data/study.ts';
import { disposeAnimations, visualCards } from './visuals.ts';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('앱을 시작할 수 없습니다.');
const app = root;

type Tab = 'reading' | 'visual' | 'research';
const tabLabels: Record<Tab, string> = { reading: '읽기', visual: '시각 자료', research: '원문 연구' };
let tab: Tab = 'reading';
let active = readRoute(location.hash);
let corpus: Corpus | undefined;
let importError = '';
let mapOpen = true;
let mapScale = 1;
let importRequest = 0;
let focusOnRoute = true;

const sources = [
  ['대한성서공회 · 개역개정 저작권 안내', 'https://bible.bskorea.or.kr/copyright_notice'],
  ['창세기 개관 · 미국 가톨릭주교회의', 'https://bible.usccb.org/bible/genesis/0'],
  ['창세기의 장소 · OpenBible.info', 'https://www.openbible.info/geo/'],
  ['원문 판본 참고 · Duke University Libraries', 'https://guides.library.duke.edu/c.php?g=289359&p=1933921']
] as const;

function navigate(hash: string, focus = true): void {
  focusOnRoute = focus;
  if (location.hash === hash) handleRoute();
  else location.hash = hash;
}

function handleRoute(): void {
  active = readRoute(location.hash);
  tab = 'reading';
  render();
  const verse = active.verse;
  if (focusOnRoute && verse) revealVerse(verse);
  if (focusOnRoute && !verse && matchMedia('(max-width:850px)').matches) {
    const heading = document.getElementById('reader-title');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  focusOnRoute = true;
}

function revealVerse(verse: number): void {
  const target = document.getElementById('verse-' + verse)
    ?? document.querySelector<HTMLElement>('.section-link[data-selected="true"]');
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}

function refresh(selector: string): void {
  render();
  app.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
}

function header(): HTMLElement {
  const home = link('성경 연구 지도', routeTo(1), 'brand');
  home.prepend(el('span', 'brand-symbol', el('i'), el('i'), el('i')));
  const controls = el('div', 'header-controls');
  controls.append(chapterPicker(), button('본문 가져오기', 'button import-button', () => {
    app.querySelector<HTMLDialogElement>('#import-dialog')?.showModal();
  }));
  return el('header', 'topbar', el('div', 'topbar-inner', home, controls));
}

function chapterPicker(): HTMLElement {
  const picker = el('details', 'chapter-picker');
  const toggle = el('summary', 'button', '장 바로가기 ', el('span', '', '▾'));
  const panel = el('div', 'picker-panel');
  const query = el('input', 'chapter-search');
  query.type = 'search';
  query.placeholder = '장 번호 또는 제목';
  query.setAttribute('aria-label', '장 번호 또는 제목 검색');
  const list = el('div', 'picker-list');
  const feedback = el('span', 'picker-feedback');
  feedback.setAttribute('aria-live', 'polite');

  function filter(): void {
    const value = query.value.trim().replace(/\s/g, '');
    list.replaceChildren();
    for (const [index, chapter] of chapters.entries()) {
      const number = index + 1;
      if (value && !chapter[0].replace(/\s/g, '').includes(value)
        && value !== String(number) && value !== number + '장') continue;
      const item = link(number + '장 · ' + chapter[0], routeTo(number), 'picker-link');
      item.addEventListener('click', () => { picker.open = false; });
      list.append(item);
    }
    feedback.textContent = list.childElementCount ? '' : '일치하는 장이 없습니다.';
  }

  query.addEventListener('input', filter);
  query.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      picker.open = false;
      toggle.focus();
    }
  });
  picker.addEventListener('toggle', () => { if (picker.open) query.focus(); });
  filter();
  panel.append(query, feedback, list);
  picker.append(toggle, panel);
  return picker;
}

const positions: readonly (readonly [number, number])[] = [[27, 25], [73, 25], [81, 72], [50, 85], [19, 72]];

function atlas(route: Route): HTMLElement {
  const atlas = el('section', 'atlas');
  atlas.setAttribute('aria-labelledby', 'atlas-title');
  const heading = el('div', 'atlas-title',
    el('p', 'eyebrow', '창세기 1–50장'), el('h1', '', '창세기'), el('p', 'muted', '이야기의 가지를 따라 본문과 연구 자료를 탐색하세요.'));
  heading.querySelector('h1')?.setAttribute('id', 'atlas-title');
  const tools = el('div', 'map-tools');
  const toggle = button(mapOpen ? '지도 접기' : '지도 펼치기', 'button small', () => {
    mapOpen = !mapOpen;
    refresh('#map-toggle');
  });
  toggle.id = 'map-toggle';
  toggle.setAttribute('aria-controls', 'map-canvas');
  toggle.setAttribute('aria-expanded', String(mapOpen));
  tools.append(toggle);
  if (mapOpen) {
    const zoom = button(mapScale === 1 ? '확대' : '축소', 'button small zoom-button', () => {
      mapScale = mapScale === 1 ? 1.16 : 1;
      refresh('#map-zoom');
    });
    zoom.id = 'map-zoom';
    zoom.setAttribute('aria-pressed', String(mapScale > 1));
    tools.append(zoom);
  }
  atlas.append(el('div', 'atlas-top', heading, tools));
  const map = el('div', 'map-canvas');
  map.id = 'map-canvas';
  map.hidden = !mapOpen;
  const space = el('div', 'map-space', el('div', 'orbital outer'), el('div', 'orbital inner'));
  space.style.setProperty('--map-scale', String(mapScale));
  const hub = el('div', 'map-hub', el('span', 'hub-text', '창세기'));
  hub.setAttribute('aria-hidden', 'true');
  space.append(hub);
  for (const [index, group] of groups.entries()) {
    const position = positions[index];
    if (!position) continue;
    const [x, y] = position;
    const selected = group.id === route.group.id;
    const line = el('i', 'map-ray' + (selected ? ' active' : ''));
    line.setAttribute('aria-hidden', 'true');
    line.style.setProperty('--x', x + '%');
    line.style.setProperty('--y', y + '%');
    space.append(line);
    const entry = button('', 'map-node branch-' + index, () => {
      if (selected) {
        const listing = app.querySelector<HTMLDetailsElement>('#chapter-branch');
        if (!listing) return;
        listing.open = !listing.open;
        entry.setAttribute('aria-expanded', String(listing.open));
        return;
      }
      navigate(routeTo(group.first, 0, group.id), false);
      requestAnimationFrame(() => app.querySelector<HTMLElement>('#node-' + group.id)?.focus({ preventScroll: true }));
    });
    entry.id = 'node-' + group.id;
    if (selected) entry.setAttribute('aria-current', 'true');
    entry.setAttribute('aria-expanded', String(selected));
    entry.setAttribute('aria-controls', 'chapter-branch');
    entry.style.setProperty('--x', x + '%');
    entry.style.setProperty('--y', y + '%');
    entry.append(el('span', 'node-range', group.label), el('strong', '', group.title));
    space.append(entry);
  }
  map.append(space);
  atlas.append(map, chapterBranch(route.group, route.chapter));
  return atlas;
}

function chapterBranch(group: StoryGroup, chapter: number): HTMLElement {
  const details = el('details', 'chapter-branch');
  details.id = 'chapter-branch';
  details.open = true;
  details.addEventListener('toggle', () => {
    app.querySelector<HTMLElement>('#node-' + group.id)?.setAttribute('aria-expanded', String(details.open));
  });
  const title = el('summary', 'branch-summary', el('span', '', el('strong', '', group.title),
    el('span', 'branch-range', group.label)), el('span', 'caret', '⌄'));
  const list = el('div', 'branch-chapters');
  for (let number = group.first; number <= group.last; number += 1) {
    const a = link(String(number), routeTo(number, 0, group.id), 'chapter-chip');
    a.setAttribute('aria-label', '창세기 ' + number + '장');
    if (number === chapter) a.setAttribute('aria-current', 'page');
    list.append(a);
  }
  details.append(title, el('p', 'branch-description', group.description), list);
  return details;
}

function chapterNav(route: Route): HTMLElement {
  const nav = el('nav', 'chapter-nav');
  nav.setAttribute('aria-label', '이전 장과 다음 장');
  const previous = route.chapter > 1
    ? link('← 이전 장', routeTo(route.chapter - 1), 'button small')
    : el('span', 'button small inactive', '← 이전 장');
  const next = route.chapter < 50
    ? link('다음 장 →', routeTo(route.chapter + 1), 'button small')
    : el('span', 'button small inactive', '다음 장 →');
  nav.append(previous, next);
  return nav;
}

function reader(route: Route): HTMLElement {
  const [title, summary] = chapters[route.chapter - 1] ?? ['창세기', ''];
  const panel = el('article', 'reader');
  panel.setAttribute('aria-labelledby', 'reader-title');
  const head = el('header', 'reader-header');
  const number = el('div', 'reader-number', '창세기 ', el('span', '', String(route.chapter)), '장');
  const titleNode = el('h2', '', title);
  titleNode.id = 'reader-title';
  titleNode.tabIndex = -1;
  head.append(el('div', 'reader-meta', number, chapterNav(route)), titleNode, el('p', 'chapter-summary', summary));
  panel.append(head, readerNavigation());
  const content = el('div', 'reader-content');
  content.id = 'reader-panel';
  content.setAttribute('aria-labelledby', 'tab-' + tab);
  if (tab === 'reading') content.append(reading(route));
  if (tab === 'visual') content.append(visualCards(route.chapter));
  if (tab === 'research') content.append(research(route));
  panel.append(content);
  return panel;
}

function readerNavigation(): HTMLElement {
  const nav = el('nav', 'reader-tabs');
  nav.setAttribute('aria-label', '학습 보기');
  for (const key of ['reading', 'visual', 'research'] as const) {
    const entry = button(tabLabels[key], 'tab', () => {
      tab = key;
      refresh('#tab-' + key);
    });
    entry.id = 'tab-' + key;
    entry.setAttribute('aria-controls', 'reader-panel');
    if (tab === key) entry.setAttribute('aria-current', 'true');
    nav.append(entry);
  }
  return nav;
}

function reading(route: Route): HTMLElement {
  const box = el('div', 'reading');
  const heading = el('h3', 'subheading', '장·절 단락');
  const list = el('div', 'section-list');
  for (const section of chapterSections(route.chapter)) {
    const chapter = route.chapter;
    const verse = chapter === section[1] ? section[2] : 1;
    const row = link('', routeTo(chapter, verse), 'section-link');
    row.append(el('span', 'verse-range', sectionLabel(section)), el('strong', '', section[5]), el('span', 'go-arrow', '↗'));
    if (route.verse && verseInSection(chapter, route.verse, section)) {
      row.dataset.selected = 'true';
      row.setAttribute('aria-current', 'location');
    }
    list.append(row);
  }
  box.append(heading, list, el('p', 'source-line', '장·절 단락 · 성경 장절 정리.xlsx / 1. 창세기'));
  const verses = corpus?.chapters.get(route.chapter);
  const passage = el('section', 'passage');
  passage.append(el('div', 'passage-head', el('h3', 'subheading', '개역개정 본문'),
    link('공식 본문 ↗', bskGenesis(route.chapter, route.verse || 1), 'text-link', true)));
  if (verses && corpus) {
    passage.append(el('p', 'source-line', corpus.attribution), verseList(verses, route));
  } else {
    passage.append(el('div', 'missing-box',
      el('p', '', '개역개정 창세기 파일을 가져오면 여기에서 읽을 수 있습니다.'),
      button('본문 파일 선택 안내', 'button small', () => app.querySelector<HTMLDialogElement>('#import-dialog')?.showModal())));
  }
  box.append(passage);
  return box;
}

function verseList(verses: readonly Verse[], route: Route): HTMLElement {
  const list = el('ol', 'verses');
  for (const verse of verses) {
    const line = el('li', 'verse-row');
    const anchor = link(String(verse.number), routeTo(route.chapter, verse.number), 'verse-number');
    anchor.setAttribute('aria-label', verse.number + '절');
    line.id = 'verse-' + verse.number;
    line.tabIndex = -1;
    if (route.verse === verse.number) line.dataset.active = 'true';
    line.append(anchor, el('span', 'verse-text', verse.text));
    if (verse.notes.length) {
      line.append(el('div', 'verse-notes', ...verse.notes.map(note => el('p', '', note))));
    }
    list.append(line);
  }
  return list;
}

function research(route: Route): HTMLElement {
  const content = el('section', 'research');
  const related = researchNotes.filter(note => note.chapter === route.chapter);
  if (!related.length) content.append(el('p', 'muted', '이 장의 원문 대조 기록은 준비 중입니다.'));
  function card(note: typeof researchNotes[number]): HTMLElement {
    const item = el('article', 'research-card', link('창 ' + note.chapter + ':' + note.verse,
      routeTo(note.chapter, note.verse), 'eyebrow'), el('h3', '', note.title));
    for (const [label, value] of [['원문 관찰', note.observation], ['해석과 연결', note.interpretation], ['판단 범위', note.limitation]] as const) {
      item.append(el('h4', '', label), el('p', '', value));
    }
    const relationList = el('ul', 'relations');
    for (const relation of note.relations) relationList.append(el('li', '', el('strong', '', relation.label),
      ' · ' + relation.kind, el('p', '', relation.reason)));
    item.append(relationList, el('h4', '', '대조 출처'),
      el('ul', 'reference-list', ...note.links.map(source => el('li', '', link(source.label + ' ↗', source.url, 'text-link', true)))));
    return item;
  }
  content.append(...related.map(card));
  const other = researchNotes.filter(note => !related.includes(note));
  const menu = el('details', 'all-visuals', el('summary', '', '다른 장의 원문 연구'), ...other.map(card));
  content.append(menu);
  return content;
}

function importDialog(): HTMLDialogElement {
  const dialog = el('dialog', 'import-dialog');
  dialog.id = 'import-dialog';
  dialog.setAttribute('aria-labelledby', 'import-title');
  const heading = el('h2', '', '개역개정 본문 가져오기');
  heading.id = 'import-title';
  const status = el('p', 'import-status', importError || (corpus ? '창세기 50장 전체를 불러왔습니다.' : '창세기 1–50장이 담긴 JSON 파일을 선택해 주세요.'));
  status.setAttribute('role', 'status');
  const file = el('input', 'file-picker');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.setAttribute('aria-label', '개역개정 창세기 JSON 파일');
  file.addEventListener('change', async () => {
    const request = ++importRequest;
    const picked = file.files?.[0];
    if (!picked) return;
    try {
      if (picked.size > 10_000_000) throw new Error('10 MB 이내의 JSON 파일을 선택해 주세요.');
      const result = parseCorpus(await picked.text());
      if (request !== importRequest) return;
      corpus = result;
      importError = '';
      dialog.close();
      render();
      app.querySelector<HTMLButtonElement>('.import-button')?.focus();
    } catch (error) {
      if (request !== importRequest) return;
      importError = error instanceof Error ? error.message : '본문 파일을 읽을 수 없습니다.';
      status.textContent = importError;
    } finally {
      file.value = '';
    }
  });
  dialog.append(heading, el('p', 'muted', '선택한 파일은 현재 브라우저 탭에서만 읽습니다.'), status, file,
    el('p', 'source-line', '필수 항목 · translation, book, attribution, chapters. 장별 절 번호와 절 수를 확인합니다.'),
    button('닫기', 'button', () => dialog.close()));
  return dialog;
}

function footer(): HTMLElement {
  const panel = el('details', 'sources', el('summary', '', '참고 자료와 출처'),
    el('p', '', '장·절 단락은 사용자 작성 자료 ‘성경 장절 정리.xlsx’의 ‘1. 창세기’ 시트를 바탕으로 구성했습니다.'),
    el('ul', 'reference-list', ...sources.map(([title, url]) => el('li', '', link(title + ' ↗', url, 'text-link', true)))));
  return el('footer', 'footer', panel);
}

function render(): void {
  disposeAnimations(app);
  const main = el('main', 'workspace', atlas(active), reader(active));
  main.id = 'main';
  main.tabIndex = -1;
  app.replaceChildren(header(), main, footer(), importDialog());
  document.title = '창세기 ' + active.chapter + '장 · 성경 연구 지도';
}

document.querySelector('.skip-link')?.addEventListener('click', event => {
  event.preventDefault();
  document.querySelector<HTMLElement>('#reader-panel')?.scrollIntoView();
  document.querySelector<HTMLElement>('#tab-reading')?.focus();
});
window.addEventListener('hashchange', handleRoute);
render();
if (active.verse) revealVerse(active.verse);
