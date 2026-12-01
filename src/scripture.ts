import { getVerseCount } from './core.ts';

export interface Verse {
  readonly number: number;
  readonly text: string;
  readonly notes: readonly string[];
}

export interface Corpus {
  readonly attribution: string;
  readonly chapters: ReadonlyMap<number, readonly Verse[]>;
}

type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };
type Dict = { readonly [key: string]: Json };

function isObject(value: Json | undefined): value is Dict {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isArray(value: Json | undefined): value is readonly Json[] {
  return Array.isArray(value);
}

export function parseCorpus(source: string): Corpus {
  const input: Json = JSON.parse(source.replace(/^\uFEFF/, ''));
  if (!isObject(input) || input.translation !== '개역개정' || input.book !== '창세기'
    || typeof input.attribution !== 'string' || !input.attribution.trim() || !isArray(input.chapters)) {
    throw new Error('판본, 책 이름, 출처와 장 목록을 확인해 주세요. 개역개정 창세기 파일이 필요합니다.');
  }
  const chapters = new Map<number, readonly Verse[]>();
  for (const item of input.chapters) {
    if (!isObject(item) || typeof item.number !== 'number' || !Number.isInteger(item.number)
      || !getVerseCount(item.number) || chapters.has(item.number) || !isArray(item.verses)
      || item.verses.length !== getVerseCount(item.number)) {
      throw new Error('중복된 장, 존재하지 않는 장 또는 절 수가 다른 장이 있습니다.');
    }
    const verses = item.verses.map((entry, index): Verse => {
      if (!isObject(entry) || entry.number !== index + 1 || typeof entry.text !== 'string' || !entry.text.trim()) {
        throw new Error(item.number + '장 ' + (index + 1) + '절의 번호나 본문을 확인해 주세요.');
      }
      const notes: string[] = [];
      if (entry.notes !== undefined) {
        if (!isArray(entry.notes)) throw new Error('각주는 문자열 목록이어야 합니다.');
        for (const note of entry.notes) {
          if (typeof note !== 'string') throw new Error('각주는 문자열이어야 합니다.');
          notes.push(note);
        }
      }
      return { number: index + 1, text: entry.text, notes };
    });
    chapters.set(item.number, verses);
  }
  if (chapters.size !== 50) throw new Error('창세기 1–50장 전체가 한 파일에 있어야 합니다.');
  return { attribution: input.attribution, chapters };
}
