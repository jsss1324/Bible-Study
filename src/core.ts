import { groups, type StoryGroup } from './data/chapters.ts';
import { sections, verseCounts, type SectionRow } from './data/sections.ts';

export interface Route {
  readonly chapter: number;
  readonly verse: number;
  readonly group: StoryGroup;
}

export function getVerseCount(chapter: number): number {
  return verseCounts[chapter - 1] ?? 0;
}

export function readRoute(hash: string): Route {
  const parts = /^#\/genesis\/([1-9]\d?)(?:\?(.*))?$/.exec(hash);
  const candidate = Number(parts?.[1]);
  const chapter = candidate <= 50 ? candidate : 1;
  const params = new URLSearchParams(parts?.[2] ?? '');
  const rawVerse = params.get('verse') ?? '';
  const number = /^[1-9]\d?$/.test(rawVerse) ? Number(rawVerse) : 0;
  const verse = number <= getVerseCount(chapter) ? number : 0;
  const requested = groups.find(group => group.id === params.get('group')
    && chapter >= group.first && chapter <= group.last);
  const boundary = chapter === 11 && verse >= 27 ? 'abraham'
    : chapter === 25 && verse >= 19 ? 'jacob' : '';
  const group = (verse === 0 ? requested : undefined)
    ?? groups.find(group => group.id === boundary)
    ?? groups.find(group => chapter >= group.first && chapter <= group.last)
    ?? groups[0];
  if (!group) throw new Error('창세기 구간 데이터가 비어 있습니다.');
  return { chapter, verse, group };
}

export function routeTo(chapter: number, verse = 0, group = ''): string {
  const params = new URLSearchParams();
  if (verse > 0) params.set('verse', String(verse));
  if (group) params.set('group', group);
  return '#/genesis/' + chapter + (params.size ? '?' + params : '');
}

export function chapterSections(chapter: number): readonly SectionRow[] {
  return sections.filter(([, start, , end]) => start <= chapter && end >= chapter);
}

export function verseInSection(chapter: number, verse: number, section: SectionRow): boolean {
  const [, first, start, last, end] = section;
  return chapter >= first && chapter <= last
    && (chapter !== first || verse >= start) && (chapter !== last || verse <= end);
}

export function sectionLabel(section: SectionRow): string {
  const [, first, start, last, end] = section;
  return first === last ? first + ':' + start + '–' + end : first + ':' + start + '–' + last + ':' + end;
}
