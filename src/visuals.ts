import { el, button, link } from './dom.ts';
import { routeTo } from './core.ts';
import { visuals, type StudyVisual, type Step } from './data/study.ts';

const labels = {
  sequence: '이야기 흐름', family: '계보', journey: '이동 경로', compare: '비교'
} satisfies Record<StudyVisual['kind'], string>;

export function visualCards(chapter: number): HTMLElement {
  const panel = el('section', 'visual-cards');
  const related = visuals.filter(visual => chapter >= visual.first && chapter <= visual.last);
  for (const visual of related) panel.append(visualCard(visual));
  const list = el('details', 'all-visuals');
  list.append(el('summary', '', '모든 시각 자료'), ...visuals.filter(visual => !related.includes(visual)).map(visualCard));
  panel.append(list);
  return panel;
}

function visualCard(visual: StudyVisual): HTMLElement {
  const card = el('details', 'visual-card');
  card.append(el('summary', 'visual-summary', el('span', 'eyebrow', labels[visual.kind]),
    el('strong', '', visual.title)));
  card.append(el('p', 'visual-description', visual.description));
  if (visual.animate) {
    const player = animation(visual);
    card.append(player);
    card.addEventListener('toggle', () => {
      if (!card.open) player.dispatchEvent(new Event('dispose'));
    });
  }
  const diagram = el('ol', 'diagram ' + visual.kind);
  for (const [index, step] of visual.steps.entries()) {
    const item = el('li', 'diagram-item', el('span', 'step-number', String(index + 1)));
    const parent = step.parent === undefined ? undefined : visual.steps[step.parent];
    const inside = el('div', 'step-content', el('strong', '', step.title));
    if (parent) inside.append(el('span', 'edge-label', '연결 · ' + parent.title));
    inside.append(el('p', '', step.detail), passage(step));
    item.append(inside);
    item.style.setProperty('--depth', String(parent ? (parent.parent === undefined ? 1 : 2) : 0));
    diagram.append(item);
  }
  card.append(diagram);
  return card;
}

function passage(step: Step): HTMLAnchorElement {
  return link('창 ' + step.reference, routeTo(step.chapter, step.verse), 'text-link');
}

export function disposeAnimations(container: HTMLElement): void {
  for (const anim of container.querySelectorAll<HTMLElement>('.study-animation')) {
    anim.dispatchEvent(new Event('dispose'));
  }
}

function animation(visual: StudyVisual): HTMLElement {
  const panel = el('section', 'study-animation');
  const art = el('div', 'scene-art');
  art.setAttribute('aria-hidden', 'true');
  art.dataset.story = visual.id;
  art.append(el('div', 'scene-light'), el('div', 'scene-land'), el('div', 'scene-water'), el('div', 'scene-object'));
  const caption = el('div', 'scene-caption');
  const meter = el('div', 'scene-meter');
  const status = el('p', 'sr-only');
  status.setAttribute('aria-live', 'polite');
  const dots = el('div', 'scene-dots');
  const controls = el('div', 'animation-controls');
  let index = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  const play = button('재생', 'button primary', () => {
    if (timer !== undefined) {
      stop();
      return;
    }
    if (index === visual.steps.length - 1) index = 0;
    paint();
    play.textContent = '일시정지';
    timer = setInterval(() => {
      index += 1;
      paint();
      if (index >= visual.steps.length - 1) stop();
    }, 2450);
  });
  controls.append(play, button('처음부터', 'button quiet', () => {
    stop();
    index = 0;
    paint();
  }));
  panel.addEventListener('dispose', stop);
  panel.append(art, caption, controls, dots, meter, status);

  function stop(): void {
    if (timer !== undefined) clearInterval(timer);
    timer = undefined;
    play.textContent = '재생';
  }

  const marks = visual.steps.map((step, stepIndex) => {
    const mark = button(String(stepIndex + 1), 'scene-dot', () => {
      stop();
      index = stepIndex;
      paint();
    });
    mark.setAttribute('aria-label', step.title);
    dots.append(mark);
    return mark;
  });

  function paint(): void {
    const step = visual.steps[index];
    if (!step) return;
    art.dataset.step = String(index + 1);
    caption.replaceChildren(el('strong', '', step.title), el('p', '', step.detail), passage(step));
    meter.style.setProperty('--progress', (100 * (index + 1) / visual.steps.length) + '%');
    status.textContent = step.title + ' · ' + (index + 1) + '/' + visual.steps.length;
    marks.forEach((mark, stepIndex) => mark.setAttribute('aria-pressed', String(stepIndex === index)));
  }

  paint();
  return panel;
}
