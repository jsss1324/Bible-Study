import assert from 'node:assert/strict';
import test from 'node:test';
import { chapters, groups } from '../src/data/chapters.ts';
import { sections } from '../src/data/sections.ts';
import { visuals } from '../src/data/study.ts';
import { chapterSections, getVerseCount, readRoute, routeTo, verseInSection } from '../src/core.ts';
import { parseCorpus } from '../src/scripture.ts';

test('50개 장과 91개 단락이 1,533절을 빠짐없이 한 번씩 포함한다', () => {
  assert.equal(chapters.length, 50);
  assert.equal(sections.length, 91);
  let total = 0;
  for (let chapter = 1; chapter <= 50; chapter++) {
    const number = getVerseCount(chapter);
    total += number;
    for (let verse = 1; verse <= number; verse++) {
      assert.equal(chapterSections(chapter).filter(section => verseInSection(chapter, verse, section)).length, 1, chapter + ':' + verse);
    }
  }
  assert.equal(total, 1533);
  assert.equal(new Set(sections.map(section => section[0])).size, 91);
});

test('11:27과 25:19에서 가지가 바뀌고 잘못된 주소는 안전하게 처리한다', () => {
  for (const [chapter, verse, group] of [[11,26,'origins'],[11,27,'abraham'],[25,18,'abraham'],[25,19,'jacob'],[50,26,'egypt']]) {
    const parsed = readRoute(routeTo(chapter, verse));
    assert.deepEqual([parsed.chapter, parsed.verse, parsed.group.id], [chapter, verse, group]);
  }
  assert.equal(readRoute('#/genesis/51').chapter, 1);
  assert.equal(readRoute('#/genesis/50?verse=27').verse, 0);
  assert.equal(readRoute(routeTo(11, 0, 'abraham')).group.id, 'abraham');
  assert.equal(groups.length, 5);
});

test('모든 시각 자료의 장절과 가족 부모 참조가 유효하다', () => {
  assert.equal(new Set(visuals.map(visual => visual.id)).size, visuals.length);
  assert.equal(visuals.filter(visual => visual.animate).length, 2);
  for (const visual of visuals) {
    for (const [i, step] of visual.steps.entries()) {
      assert.ok(step.verse >= 1 && step.verse <= getVerseCount(step.chapter));
      if (step.parent !== undefined) assert.ok(step.parent >= 0 && step.parent < i);
    }
  }
});

function fixture() {
  return {
    translation: '개역개정', book: '창세기', attribution: '자동 검증용 가상 데이터',
    chapters: Array.from({ length: 50 }, (_, index) => ({
      number: index + 1,
      verses: Array.from({ length: getVerseCount(index + 1) }, (_, verse) => ({
        number: verse + 1, text: '임시 본문 ' + (index + 1) + ':' + (verse + 1), notes: ['테스트 각주']
      }))
    }))
  };
}

test('본문 검증기가 50장을 읽고 다른 판본·누락·잘못된 절을 거절한다', () => {
  const source = fixture();
  const corpus = parseCorpus(JSON.stringify(source));
  assert.equal(corpus.chapters.size, 50);
  assert.equal(corpus.chapters.get(50)?.[25]?.notes[0], '테스트 각주');
  assert.throws(() => parseCorpus(JSON.stringify({ ...source, translation: '개역한글' })));
  assert.throws(() => parseCorpus(JSON.stringify({ ...source, chapters: [null] })));
  assert.throws(() => parseCorpus(JSON.stringify({ ...source, chapters: source.chapters.slice(1) })));
  source.chapters[0].verses[0].number = 12;
  assert.throws(() => parseCorpus(JSON.stringify(source)));
});
