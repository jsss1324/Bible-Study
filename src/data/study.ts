export interface Step {
  readonly title: string;
  readonly detail: string;
  readonly reference: string;
  readonly chapter: number;
  readonly verse: number;
  readonly parent?: number;
}

export interface StudyVisual {
  readonly id: string;
  readonly kind: 'sequence' | 'family' | 'journey' | 'compare';
  readonly title: string;
  readonly description: string;
  readonly first: number;
  readonly last: number;
  readonly steps: readonly Step[];
  readonly animate?: true;
}

function step(title: string, detail: string, reference: string, chapter: number, verse: number, parent?: number): Step {
  const entry = { title, detail, reference, chapter, verse };
  return parent === undefined ? entry : { ...entry, parent };
}

export const visuals: readonly StudyVisual[] = [
  {
    id: 'creation', kind: 'sequence', title: '창조와 안식', first: 1, last: 2, animate: true,
    description: '여섯 날의 창조에서 일곱째 날의 안식까지 본문이 제시하는 순서를 따라간다.',
    steps: [
      step('첫째 날 · 빛', '빛과 어둠이 구분되고 낮과 밤이 이름을 얻는다.', '1:3–5', 1, 3),
      step('둘째 날 · 궁창', '물 사이에 궁창이 놓인다.', '1:6–8', 1, 6),
      step('셋째 날 · 땅과 식물', '뭍이 드러나고 땅이 풀과 나무를 낸다.', '1:9–13', 1, 9),
      step('넷째 날 · 광명체', '큰 광명체와 작은 광명체, 별이 등장한다.', '1:14–19', 1, 14),
      step('다섯째 날 · 바다와 하늘', '물에 사는 생물과 하늘의 새가 등장한다.', '1:20–23', 1, 20),
      step('여섯째 날 · 육지와 사람', '육지의 동물과 사람이 만들어진다.', '1:24–31', 1, 24),
      step('일곱째 날 · 안식', '하나님이 일을 마치시고 이 날에 복을 주신다.', '2:1–3', 2, 1)
    ]
  },
  {
    id: 'flood', kind: 'sequence', title: '노아와 홍수의 흐름', first: 6, last: 9, animate: true,
    description: '방주를 만드는 명령부터 홍수 이후의 언약까지 따라간다.',
    steps: [
      step('방주를 만들다', '하나님이 노아에게 방주를 만들라는 명령을 주신다.', '6:9–22', 6, 9),
      step('방주에 들어가다', '노아 일행이 들어가고 물이 불어난다.', '7:1–24', 7, 1),
      step('물이 줄어들다', '방주가 머물고 노아는 새들을 내보낸다.', '8:1–14', 8, 1),
      step('방주 밖으로', '노아 가족이 방주를 떠나고 노아가 제단을 쌓는다.', '8:15–22', 8, 15),
      step('언약의 표징', '하나님이 언약을 세우고 무지개를 그 표징으로 주신다.', '9:8–17', 9, 8)
    ]
  },
  {
    id: 'abraham-family', kind: 'family', title: '아브라함 가문의 계보', first: 11, last: 25,
    description: '창세기 서사의 주요 가족 관계를 성경 구절과 함께 펼친다.',
    steps: [
      step('데라', '아브람·나홀·하란의 아버지.', '11:27', 11, 27),
      step('아브람 → 아브라함', '데라의 아들. 언약의 말씀 가운데 이름이 바뀐다.', '17:5', 17, 5, 0),
      step('사래 → 사라', '아브라함의 아내이며 이삭의 어머니.', '17:15–16, 21:1–3', 17, 15, 1),
      step('이삭', '아브라함과 사라의 아들.', '21:1–3', 21, 1, 2),
      step('하갈', '사라의 여종으로 소개되며 이스마엘을 낳는다.', '16:1–3, 15', 16, 1, 1),
      step('이스마엘', '아브라함과 하갈의 아들. 후손이 25장에 기록된다.', '16:15, 25:12–18', 25, 12, 4)
    ]
  },
  {
    id: 'abraham-journey', kind: 'journey', title: '데라와 아브라함의 여정', first: 11, last: 24,
    description: '본문의 이동 순서를 나타낸 개념도다. 현대 지도상의 정확한 여행 경로는 확인되지 않았다.',
    steps: [
      step('갈대아 우르', '데라 일행이 출발한다. 고대 지명의 세부 비정에는 논의가 있다.', '11:31', 11, 31),
      step('하란', '데라 일행이 머문다. 아브람의 가나안 출발이 이어진다.', '11:31–12:5', 12, 4),
      step('가나안 · 세겜', '아브람이 약속을 듣고 제단을 쌓는다.', '12:6–7', 12, 6),
      step('벧엘 동쪽 · 네겝', '벧엘과 아이 사이에 장막을 친 뒤 남쪽으로 옮긴다.', '12:8–9', 12, 8),
      step('애굽', '기근 중에 애굽으로 내려간다.', '12:10', 12, 10),
      step('가나안으로 돌아오다', '아브람은 남방과 벧엘을 거쳐 헤브론에 이른다.', '13:1–4, 18', 13, 1)
    ]
  },
  {
    id: 'jacob-family', kind: 'family', title: '야곱의 가족과 열두 아들', first: 25, last: 36,
    description: '열두 아들을 각 어머니와 연결한다. 디나는 30:21에서 별도로 확인할 수 있다.',
    steps: [
      step('이삭과 리브가', '에서와 야곱의 부모.', '25:19–26', 25, 19),
      step('에서', '야곱의 형. 자손이 36장에 기록된다.', '25:25, 36:1', 25, 25, 0),
      step('야곱 → 이스라엘', '에서의 동생. 귀환 도중 새 이름을 얻는다.', '32:28', 32, 28, 0),
      step('레아', '르우벤·시므온·레위·유다·잇사갈·스불론의 어머니. 딸 디나도 낳는다.', '29:31–35, 30:17–21', 29, 31, 2),
      step('라헬', '요셉·베냐민의 어머니.', '30:22–24, 35:16–18', 30, 22, 2),
      step('빌하', '단·납달리의 어머니.', '30:1–8', 30, 1, 2),
      step('실바', '갓·아셀의 어머니.', '30:9–13', 30, 9, 2)
    ]
  },
  {
    id: 'jacob-journey', kind: 'journey', title: '야곱의 하란 왕복', first: 27, last: 35,
    description: '출발과 귀환의 주요 지점을 본문 순서로 확인한다.',
    steps: [
      step('브엘세바', '야곱이 하란을 향해 출발한다.', '28:10', 28, 10),
      step('벧엘', '꿈에서 약속을 듣고 지명을 붙인다.', '28:11–22', 28, 11),
      step('하란', '라헬과 라반을 만나 그 가정에서 지낸다.', '29:1–20', 29, 1),
      step('길르앗', '귀환 중 야곱과 라반이 경계를 정한다.', '31:21–25, 44–55', 31, 21),
      step('얍복', '야곱이 밤에 씨름한다.', '32:22–32', 32, 22),
      step('세겜과 벧엘', '에서와 재회한 뒤 세겜에 이르고 이후 벧엘로 향한다.', '33:18–20, 35:1–7', 33, 18)
    ]
  },
  {
    id: 'joseph-story', kind: 'sequence', title: '요셉과 형제들의 서사', first: 37, last: 50,
    description: '요셉의 꿈과 형제들의 반응을 따라가고 유다와 다말 이야기가 놓인 위치를 함께 본다.',
    steps: [
      step('꿈과 이별', '형제들의 반발이 이어지고 요셉이 애굽으로 팔려 간다.', '37장', 37, 1),
      step('유다와 다말', '요셉 서사 가운데 유다 가문의 이야기가 전개된다.', '38장', 38, 1),
      step('집과 감옥', '요셉은 보디발의 집에서 감옥으로 옮겨지고, 그곳에서 꿈을 해석한다.', '39–40장', 39, 1),
      step('바로의 꿈', '요셉이 꿈을 설명하고 기근에 대비한다.', '41장', 41, 1),
      step('형제들의 재회', '베냐민과 유다가 관여하는 사건 끝에 요셉이 정체를 밝힌다.', '42–45장', 45, 1),
      step('애굽 정착', '야곱의 가족이 애굽으로 옮기고 이후 형제들이 다시 화해한다.', '46–50장', 50, 15)
    ]
  },
  {
    id: 'egypt-journey', kind: 'journey', title: '가나안과 애굽의 왕래', first: 42, last: 50,
    description: '기근이 시작된 뒤의 왕래와 이주, 장례를 위한 귀환을 구분한다.',
    steps: [
      step('첫 번째 방문', '형들이 곡식을 사러 간다. 시므온은 애굽에 남는다.', '42:1–25', 42, 1),
      step('두 번째 방문', '베냐민과 함께 다시 애굽으로 간다.', '43:1–15', 43, 1),
      step('브엘세바에서 고센으로', '야곱 가문이 브엘세바를 거쳐 애굽으로 이주한다.', '46:1–7, 28–34', 46, 1),
      step('막벨라로 귀환', '야곱의 장례 행렬이 가나안으로 향하고 이후 애굽으로 돌아간다.', '50:7–14', 50, 7)
    ]
  },
  {
    id: 'blessings', kind: 'compare', title: '야곱의 마지막 축복과 말', first: 48, last: 49,
    description: '요셉의 두 아들을 향한 축복과 야곱의 아들들을 향한 마지막 말을 비교한다.',
    steps: [
      step('에브라임과 므낫세', '야곱이 요셉의 두 아들을 맞아 축복한다. 장자 므낫세와 에브라임에게 손을 얹는 순서가 요셉의 예상과 다르다.', '48:8–20', 48, 8),
      step('야곱의 열두 아들', '야곱이 아들들을 모아 각 사람에 관해 말한다. 이어 장지에 관한 당부를 남긴다.', '49:1–28', 49, 1)
    ]
  }
];

export interface ResearchLink {
  readonly label: string;
  readonly url: string;
}

export interface ResearchNote {
  readonly chapter: number;
  readonly verse: number;
  readonly title: string;
  readonly observation: string;
  readonly interpretation: string;
  readonly limitation: string;
  readonly links: readonly ResearchLink[];
  readonly relations: readonly { readonly label: string; readonly kind: '직접 인용' | '주제 비교'; readonly reason: string }[];
}

export const researchNotes: readonly ResearchNote[] = [
  {
    chapter: 2, verse: 21, title: '옆구리와 70인역의 어휘',
    observation: '마소라 본문의 히브리어 표제어는 צֵלָע이다. Rahlfs 1935년판 70인역 창 2:21의 πλευρῶν과 요 19:34에서 비교할 그리스어는 같은 표제어 πλευρά에 속한다.',
    interpretation: '두 문맥에서 옆면 또는 옆구리와 관련된 어휘가 쓰인다. 창세기 시트에서 제안한 창세기와 요한복음의 관계는 모형론적 읽기의 후보다.',
    limitation: '어휘가 같아도 요한의 의도나 창세기 히브리어가 가리키는 정확한 해부학적 범위는 판단을 보류한다. WTT와 BGT 모듈 직접 대조 대기.',
    links: [
      { label: 'Ad Fontes Library · 창세기 2:21 병렬 본문', url: 'https://adfonteslibrary.org/genesis-2' },
      { label: 'Rahlfs 1935 · 70인역 창세기 2:21', url: 'https://openscriptorium.org/rahlfs-lxx/genesis/2' }
    ],
    relations: [{ label: '요한복음 19:34', kind: '주제 비교', reason: '같은 그리스어 표제어를 각각의 서사 문맥에서 비교한다.' }]
  },
  {
    chapter: 7, verse: 16, title: '방주의 문을 닫으신 분',
    observation: '마소라 본문 창 7:16의 닫는 동사 표제어는 סגר이다. 바로 이어지는 주어는 여호와다.',
    interpretation: '사용자 시트가 연결한 ‘닫힌 문’의 주제를 마 25:10과 비교할 수 있다. 홍수 이야기에서 동사의 직접 기능은 문을 닫는 행위를 서술하는 데 있다.',
    limitation: '문을 어떻게 봉인했는지, 방주 밖의 사람에게 어떤 접근이 열려 있었는지는 이 절만으로 판단하기 어렵다. WTT 직접 대조 대기.',
    links: [{ label: 'Sefaria · 히브리어 창세기 7:16', url: 'https://www.sefaria.org/Genesis.7.16' }],
    relations: [{ label: '마태복음 25:10', kind: '주제 비교', reason: '문이 닫히는 두 서술을 각 문맥에서 읽는다.' }]
  },
  {
    chapter: 15, verse: 6, title: '믿음과 의로 여겨짐',
    observation: '창 15:6의 마소라 본문에는 능동형 동사가 나오고, 70인역 평행 본문에는 여겨짐을 나타내는 수동형 ἐλογίσθη가 쓰인다.',
    interpretation: '그리스어 신약의 인용을 따라가면 로마서는 아브라함의 믿음, 갈라디아서는 믿음으로 난 자들, 야고보서는 행함과 함께 작동하는 믿음이라는 각각의 논증 속에서 이 구절을 사용한다.',
    limitation: '인용 관계와 판본의 직접 사용 여부는 별개다. WTT와 BGT 모듈 직접 대조 대기.',
    links: [
      { label: 'Ad Fontes Library · 창세기 15:6 히브리어·70인역', url: 'https://adfonteslibrary.org/genesis-15' },
      { label: '창 15:6 · 롬 4:3 · 갈 3:6 · 약 2:23 본문 비교', url: 'https://www.biblegateway.com/passage/?search=Genesis+15%3A6%3BRomans+4%3A3%3BGalatians+3%3A6%3BJames+2%3A23' }
    ],
    relations: [
      { label: '로마서 4:3', kind: '직접 인용', reason: '아브라함의 믿음과 의로 여겨짐을 논한다.' },
      { label: '갈라디아서 3:6', kind: '직접 인용', reason: '아브라함의 믿음과 믿음으로 난 자들을 연결한다.' },
      { label: '야고보서 2:23', kind: '직접 인용', reason: '앞서 언급한 아브라함의 행위와 인용문을 연결한다.' }
    ]
  }
];
