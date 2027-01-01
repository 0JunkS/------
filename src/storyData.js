export const CHARACTERS = {
  narration: {
    id: 'narration',
    name: '나레이션',
    alias: '이야기꾼',
    element: 'story',
    color: '#e2e8f0',
    bg: 'rgba(51, 65, 85, 0.9)',
    voice: {
      gender: 'neutral',
      voiceIndexHint: 0,
      nativePitch: 0.98,
      femaleFallbackPitch: 0.96,
      rate: 0.98,
      toneFreq: 260,
      label: '차분한 이야기꾼',
    },
  },
  system: {
    id: 'system',
    name: '고대의 문장',
    alias: '마법의 기록',
    element: 'arcane',
    color: '#fde047',
    bg: 'rgba(88, 28, 135, 0.9)',
    voice: {
      gender: 'neutral',
      voiceIndexHint: 0,
      nativePitch: 0.82,
      femaleFallbackPitch: 0.74,
      rate: 0.88,
      toneFreq: 390,
      label: '울림 있는 고대어',
    },
  },
  kairon: {
    id: 'kairon',
    name: '카이론',
    alias: '불의 마법사 · 타오르는 심장',
    element: 'fire',
    color: '#fb7185',
    bg: 'linear-gradient(135deg, #dc2626, #ea580c)',
    voice: {
      gender: 'male',
      voiceIndexHint: 0,
      nativePitch: 1.06,
      femaleFallbackPitch: 0.78,
      rate: 1.14,
      toneFreq: 310,
      label: '활기찬 남성 톤',
    },
  },
  seria: {
    id: 'seria',
    name: '세리아',
    alias: '물의 마법사 · 고요한 물결',
    element: 'water',
    color: '#60a5fa',
    bg: 'linear-gradient(135deg, #0284c7, #2563eb)',
    voice: {
      gender: 'female',
      voiceIndexHint: 0,
      nativePitch: 1.14,
      femaleFallbackPitch: 1.18,
      rate: 0.98,
      toneFreq: 420,
      label: '또렷한 여성 톤',
    },
  },
  luen: {
    id: 'luen',
    name: '루엔',
    alias: '바람의 마법사 · 자유로운 깃털',
    element: 'wind',
    color: '#34d399',
    bg: 'linear-gradient(135deg, #059669, #10b981)',
    voice: {
      gender: 'male',
      voiceIndexHint: 1,
      nativePitch: 1.24,
      femaleFallbackPitch: 0.96,
      rate: 1.18,
      toneFreq: 360,
      label: '유쾌한 소년 톤',
    },
  },
  elodie: {
    id: 'elodie',
    name: '엘로디',
    alias: '대지의 마법사 · 굳건한 뿌리',
    element: 'earth',
    color: '#a3e635',
    bg: 'linear-gradient(135deg, #65a30d, #16a34a)',
    voice: {
      gender: 'female',
      voiceIndexHint: 1,
      nativePitch: 1.34,
      femaleFallbackPitch: 1.38,
      rate: 0.91,
      toneFreq: 460,
      label: '부드러운 여성 톤',
    },
  },
  zeon: {
    id: 'zeon',
    name: '제온',
    alias: '번개의 마법사 · 고요한 섬광',
    element: 'lightning',
    color: '#c084fc',
    bg: 'linear-gradient(135deg, #6d28d9, #4f46e5)',
    voice: {
      gender: 'male',
      voiceIndexHint: 2,
      nativePitch: 0.78,
      femaleFallbackPitch: 0.58,
      rate: 0.89,
      toneFreq: 215,
      label: '낮고 무심한 남성 톤',
    },
  },
  arken: {
    id: 'arken',
    name: '아르켄',
    alias: '다섯 원소의 대마법사 · 스승',
    element: 'all',
    color: '#fcd34d',
    bg: 'linear-gradient(135deg, #b45309, #d97706)',
    voice: {
      gender: 'male',
      voiceIndexHint: 3,
      nativePitch: 0.68,
      femaleFallbackPitch: 0.5,
      rate: 0.85,
      toneFreq: 195,
      label: '깊은 노년 남성 톤',
    },
  },
  mysterious: {
    id: 'mysterious',
    name: '정체불명의 존재',
    alias: '여섯 번째 문양의 그림자',
    element: 'shadow',
    color: '#a855f7',
    bg: 'linear-gradient(135deg, #3b0764, #1e1b4b)',
    voice: {
      gender: 'male',
      voiceIndexHint: 4,
      nativePitch: 0.54,
      femaleFallbackPitch: 0.4,
      rate: 0.81,
      toneFreq: 150,
      label: '낮고 신비로운 목소리',
    },
  },
  villager: {
    id: 'villager',
    name: '라일라 주민',
    alias: '작은 별 여관 & 마을',
    element: 'neutral',
    color: '#fbbf24',
    bg: 'linear-gradient(135deg, #78350f, #92400e)',
    voice: {
      gender: 'male',
      voiceIndexHint: 0,
      nativePitch: 0.88,
      femaleFallbackPitch: 0.68,
      rate: 0.96,
      toneFreq: 245,
      label: '중후한 주민 톤',
    },
  },
};

function line(
  speaker,
  text,
  {
    emotion = 'normal',
    pose = 'stand',
    sfx = null,
    transition = null,
    speakerDisplay = null,
    cast = null,
    cg = null,
    item = null,
    battle = null,
  } = {}
) {
  return {
    speaker,
    speakerDisplay,
    text,
    emotion,
    pose,
    sfx,
    transition,
    cast,
    cg,
    item,
    battle,
  };
}

export const STORY_SCENES = [
  // ==================== PROLOGUE ====================
  {
    id: 'prologue',
    part: 'CHAPTER 01',
    title: '프롤로그 — 마지막으로 남은 불빛',
    location: '에테르 대륙 · 별빛의 숲 · 아르켄의 마법탑',
    bgType: 'tower_exterior',
    bgmMood: 'orgel',
    rewardCoins: 2,
    lines: [
      line('narration', '아주 오래전. 아직 세상에 알려지지 않은 비밀이 존재하던 시절.', {
        transition: 'title_card',
      }),
      line('narration', '사람들은 마법을 신비로운 기적이라고 불렀다.'),
      line('narration', '누군가는 불꽃을 만들어 냈고, 누군가는 물을 움직였으며, 또 다른 누군가는 바람을 타고 하늘을 날았다.', {
        sfx: 'chime',
      }),
      line('narration', '그러나 마법은 누구에게나 허락된 힘이 아니었다. 마법을 다루는 사람들은 극히 드물었고, 그중에서도 다섯 원소를 자유롭게 다룰 수 있는 사람은 단 한 명뿐이었다.'),
      line('narration', '그의 이름은 아르켄. 세상에서 가장 위대한 마법사.', {
        cast: ['arken'],
        emotion: 'normal',
      }),
      line('narration', '그리고 그는 자신의 지식을 이어받을 다섯 명의 제자를 키우고 있었다.', {
        cg: '/assets/story/cg-first-meet.png',
      }),
      line('narration', '불꽃처럼 뜨거운 마음을 가진 소년, 카이론.', {
        cast: ['kairon'],
        emotion: 'happy',
        sfx: 'magic_fire',
      }),
      line('narration', '물처럼 차분한 판단력을 가진 소녀, 세리아.', {
        cast: ['seria'],
        emotion: 'normal',
        sfx: 'magic_water',
      }),
      line('narration', '바람처럼 자유로운 소년, 루엔.', {
        cast: ['luen'],
        emotion: 'happy',
        sfx: 'magic_wind',
      }),
      line('narration', '대지처럼 따뜻하고 굳건한 소녀, 엘로디.', {
        cast: ['elodie'],
        emotion: 'happy',
        sfx: 'magic_earth',
      }),
      line('narration', '번개처럼 빠르고 날카로운 소년, 제온.', {
        cast: ['zeon'],
        emotion: 'normal',
        sfx: 'magic_lightning',
      }),
      line('narration', '다섯 명은 서로 달랐지만, 한 가지 공통점이 있었다. 그들은 모두 아르켄을 진심으로 믿고 따랐다.', {
        cg: '/assets/story/cg-past.png',
      }),
      line('narration', '그렇게 7년이라는 시간이 흘렀다. 그리고 어느 날. 평범하기만 했던 그들의 일상이 끝났다.', {
        cg: '/assets/story/cg-vanish.png',
        transition: 'dark',
      }),
    ],
  },

  // ==================== SCENE 1 ====================
  {
    id: 'scene-1',
    part: '제1부',
    title: '장면 1. 평범한 아침',
    location: '아르켄의 마법탑 · 1층 식당',
    bgType: 'tower_hall',
    bgmMood: 'bright',
    rewardCoins: 2,
    lines: [
      line('narration', '별빛의 숲 한가운데에는 오래된 마법탑이 하나 있었다. 탑의 벽은 세월의 흔적이 가득했지만, 내부에는 언제나 따뜻한 불빛이 밝혀져 있었다.'),
      line('narration', '아침 햇살이 창문 사이로 들어왔다. 그리고 그 평화로운 아침은 언제나 그렇듯 시끄러운 소리와 함께 시작되었다.', {
        sfx: 'footsteps',
      }),
      line('kairon', '으아아아! 늦었다!', {
        emotion: 'shocked',
        pose: 'attack',
        cast: ['kairon', 'luen'],
        transition: 'shake',
      }),
      line('luen', '뭐야, 또 늦잠 잤어?', {
        emotion: 'smirk',
        cast: ['kairon', 'luen'],
      }),
      line('kairon', '누가 늦잠을 잤다는 거야! 어제 밤에 마법 연습을 하다가 조금 늦게 잔 것뿐이라고!', {
        emotion: 'angry',
        cast: ['kairon', 'luen'],
      }),
      line('seria', '그 조금이 새벽 세 시였다는 사실은 알고 있겠지?', {
        emotion: 'smirk',
        cast: ['kairon', 'seria'],
      }),
      line('kairon', '그걸 어떻게 알아?!', {
        emotion: 'shocked',
        cast: ['kairon', 'seria'],
      }),
      line('seria', '네가 어젯밤에 불꽃 마법을 연습하다가 탑의 커튼을 태웠으니까.', {
        emotion: 'angry',
        cast: ['kairon', 'seria'],
      }),
      line('kairon', '…….', {
        emotion: 'worried',
        cast: ['kairon', 'seria'],
      }),
      line('elodie', '아, 그거였구나. 어쩐지 아침에 커튼이 없더라.', {
        emotion: 'happy',
        cast: ['elodie', 'luen'],
      }),
      line('luen', '하하하! 카이론, 이제는 커튼까지 공격하는 거야?', {
        emotion: 'happy',
        cast: ['elodie', 'luen'],
      }),
      line('kairon', '웃지 마!', {
        emotion: 'angry',
        cast: ['kairon', 'luen'],
      }),
      line('narration', '갑자기 탑의 위층에서 무언가 떨어지는 소리가 들렸다.', {
        sfx: 'thud',
        transition: 'shake',
      }),
      line('zeon', '……또 시작이군.', {
        emotion: 'normal',
        cast: ['zeon', 'luen'],
      }),
      line('luen', '오, 오늘도 평화롭네.', {
        emotion: 'happy',
        cast: ['zeon', 'luen'],
      }),
      line('seria', '평화롭다는 말은 지금 상황에 어울리지 않는 것 같은데.', {
        emotion: 'worried',
        cast: ['seria', 'elodie'],
      }),
      line('elodie', '자, 일단 아침부터 먹자. 다들 배고프잖아?', {
        emotion: 'happy',
        cast: ['seria', 'elodie'],
      }),
      line('kairon', '역시 엘로디밖에 없어!', {
        emotion: 'happy',
        cast: ['kairon', 'elodie'],
      }),
      line('luen', '나도! 나도!', {
        emotion: 'happy',
        cast: ['luen', 'elodie'],
      }),
      line('seria', '너희 둘은 아침마다 똑같은 말을 하는구나.', {
        emotion: 'smirk',
        cast: ['seria', 'luen'],
      }),
      line('zeon', '……빵.', {
        emotion: 'normal',
        cast: ['zeon', 'elodie'],
      }),
      line('elodie', '후후. 제온도 먹고 싶었구나?', {
        emotion: 'happy',
        cast: ['zeon', 'elodie'],
      }),
      line('narration', '다섯 제자는 식탁에 둘러앉았다. 하지만 한 가지 이상한 점이 있었다. 오늘은 아르켄이 보이지 않았다.'),
      line('seria', '그런데…… 스승님은 어디 계시지?', {
        emotion: 'worried',
        cast: ['seria', 'elodie'],
      }),
      line('elodie', '그러게. 오늘은 아직 한 번도 못 봤어.', {
        emotion: 'worried',
        cast: ['seria', 'elodie'],
      }),
      line('kairon', '뭐야, 또 연구실에 틀어박혀 계신 거 아냐?', {
        emotion: 'normal',
        cast: ['kairon', 'luen'],
      }),
      line('luen', '아니면 몰래 맛있는 거라도 드시러 가셨나?', {
        emotion: 'smirk',
        cast: ['kairon', 'luen'],
      }),
      line('zeon', '그럴 리 없어.', {
        emotion: 'serious',
        cast: ['zeon', 'kairon'],
      }),
      line('kairon', '왜 그렇게 확신하는데?', {
        emotion: 'shocked',
        cast: ['zeon', 'kairon'],
      }),
      line('zeon', '어제 밤에도 방에 계셨으니까.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('seria', '어젯밤에 스승님을 봤어?', {
        emotion: 'shocked',
        cast: ['zeon', 'seria'],
      }),
      line('zeon', '응. 탑 꼭대기에서.', {
        emotion: 'normal',
        cast: ['zeon', 'elodie'],
      }),
      line('elodie', '무슨 일을 하고 계셨는데?', {
        emotion: 'worried',
        cast: ['zeon', 'elodie'],
      }),
      line('zeon', '잘 모르겠어. 평소와 달랐어.', {
        emotion: 'serious',
        cast: ['zeon', 'luen'],
      }),
      line('luen', '어떻게?', {
        emotion: 'worried',
        cast: ['zeon', 'luen'],
      }),
      line('zeon', '……하늘을 보고 있었어.', {
        emotion: 'sad',
        cast: ['zeon'],
      }),
      line('kairon', '뭐야, 그냥 별을 보신 거겠지.', {
        emotion: 'normal',
        cast: ['kairon', 'seria'],
      }),
      line('seria', '그렇다고 해도 직접 확인해 보는 게 좋겠어.', {
        emotion: 'serious',
        cast: ['kairon', 'seria'],
      }),
      line('elodie', '그럼 식사 후에 다 같이 찾아가 보자.', {
        emotion: 'determined',
        cast: ['elodie', 'seria'],
      }),
    ],
  },

  // ==================== SCENE 2 ====================
  {
    id: 'scene-2',
    part: '제1부',
    title: '장면 2. 비어 있는 방',
    location: '마법탑 꼭대기 · 아르켄의 연구실',
    bgType: 'study_room',
    bgmMood: 'uneasy',
    rewardCoins: 3,
    lines: [
      line('narration', '아침 식사를 마친 다섯 제자는 탑의 가장 높은 층으로 올라갔다. 연구실의 문은 평소와 달리 살짝 열려 있었다.', {
        sfx: 'footsteps',
        cg: '/assets/story/cg-missing.png',
      }),
      line('kairon', '스승님! 저희 왔어요!', {
        emotion: 'happy',
        cast: ['kairon', 'luen'],
      }),
      line('luen', '스승님? 안 계세요?', {
        emotion: 'worried',
        cast: ['kairon', 'luen'],
      }),
      line('narration', '세리아가 조심스럽게 문을 밀었다. 끼이익. 문이 열리자 익숙한 연구실이 모습을 드러냈지만, 정작 아르켄은 보이지 않았다.', {
        sfx: 'door_creak',
      }),
      line('elodie', '어……?', {
        emotion: 'shocked',
        cast: ['elodie', 'seria'],
      }),
      line('seria', '이상해.', {
        emotion: 'serious',
        cast: ['elodie', 'seria'],
      }),
      line('kairon', '어디 가신 거지?', {
        emotion: 'worried',
        cast: ['kairon', 'luen'],
      }),
      line('luen', '스승님! 저희 왔다니까요!', {
        emotion: 'worried',
        cast: ['kairon', 'luen'],
      }),
      line('zeon', '잠깐. 이상한데.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('seria', '뭐가?', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('zeon', '책이 펼쳐져 있어.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('narration', '책상 위에는 고대 원소 마법에 관한 오래된 책 한 권이 펼쳐져 있었다. 가장자리에는 아직 마르지 않은 잉크가 묻어 있었다.', {
        item: 'tome',
      }),
      line('seria', '고대 원소 마법에 관한 기록이야. 이런 기록은 스승님께서도 평소에는 거의 꺼내지 않으셨어.', {
        emotion: 'serious',
        cast: ['seria', 'elodie'],
      }),
      line('elodie', '그럼 어제부터 이걸 연구하고 계셨던 걸까?', {
        emotion: 'worried',
        cast: ['seria', 'elodie'],
      }),
      line('luen', '어? 이거 뭐지?', {
        emotion: 'shocked',
        cast: ['luen', 'kairon'],
      }),
      line('narration', '그가 책상 아래에서 집어 든 것은 불꽃, 물방울, 바람, 나뭇잎, 번개의 다섯 문양이 새겨진 작은 은색 펜던트였다.', {
        item: 'pendant',
      }),
      line('kairon', '이거…… 우리 원소잖아?', {
        emotion: 'shocked',
        cast: ['kairon', 'seria'],
      }),
      line('seria', '맞아. 그런데 이런 물건은 처음 봐.', {
        emotion: 'serious',
        cast: ['kairon', 'seria'],
      }),
      line('zeon', '나도.', {
        emotion: 'serious',
        cast: ['zeon', 'elodie'],
      }),
      line('narration', '엘로디가 펜던트를 조심스럽게 받아 든 순간, 펜던트가 희미하게 빛나기 시작했다.', {
        sfx: 'chime',
        transition: 'glow',
      }),
      line('elodie', '어……?', {
        emotion: 'shocked',
        cast: ['elodie', 'luen'],
      }),
      line('luen', '잠깐, 그거 왜 빛나는 거야?', {
        emotion: 'shocked',
        cast: ['elodie', 'luen'],
      }),
      line('kairon', '설마 스승님이 남기신 마법인가?', {
        emotion: 'shocked',
        cast: ['kairon', 'seria'],
      }),
      line('narration', '펜던트의 빛이 강해지자 책의 페이지가 저절로 넘어가기 시작하더니 마지막 페이지에서 멈췄다.'),
      line('seria', '이 글씨…… 스승님의 필체야.', {
        emotion: 'shocked',
        cast: ['seria', 'kairon'],
      }),
      line('kairon', '뭐라고 적혀 있는데?', {
        emotion: 'worried',
        cast: ['seria', 'kairon'],
      }),
      line('seria', '다섯 개의 빛이 다시 모이는 날…… 잠들어 있던 문이 열린다.', {
        emotion: 'serious',
        cast: ['seria'],
      }),
      line('luen', '그게 무슨 뜻이야?', {
        emotion: 'worried',
        cast: ['luen', 'zeon'],
      }),
      line('zeon', '아래쪽에도 글이 있어.', {
        emotion: 'serious',
        cast: ['luen', 'zeon'],
      }),
      line('seria', '만약 내가 사라진다면…… 나를 찾으려 하지 마라.', {
        emotion: 'shocked',
        cast: ['seria', 'elodie'],
      }),
      line('elodie', '……스승님께서 이런 글을 남기셨다고?', {
        emotion: 'sad',
        cast: ['seria', 'elodie'],
      }),
      line('kairon', '……뭐?! 대체 어디로 가셨다는 거야?!', {
        emotion: 'angry',
        pose: 'attack',
        sfx: 'thud',
        transition: 'shake',
        cast: ['kairon', 'seria'],
      }),
      line('narration', '그때였다. 연구실 전체가 미세하게 흔들리며 벽의 시계가 거꾸로 돌고, 펜던트에서 뿜어져 나온 빛이 허공에 문장을 새겼다.', {
        sfx: 'rumble',
        transition: 'glow',
      }),
      line('system', "'첫 번째 문은 깨어났다.'", {
        sfx: 'chime',
      }),
      line('luen', '……이건 또 뭐야?', {
        emotion: 'shocked',
        cast: ['luen', 'seria'],
      }),
      line('seria', '모두 물러서!', {
        emotion: 'determined',
        pose: 'shield',
        cast: ['luen', 'seria'],
      }),
      line('zeon', '이건 우연이 아니야.', {
        emotion: 'serious',
        cast: ['zeon', 'elodie'],
      }),
      line('elodie', '스승님께 무슨 일이 생긴 게 분명해…….', {
        emotion: 'sad',
        cast: ['zeon', 'elodie'],
      }),
      line('kairon', '찾아야 해. 스승님이 어디에 계시든, 무슨 일이 생겼든, 우리가 찾아야 한다고!', {
        emotion: 'determined',
        pose: 'attack',
        cast: ['kairon', 'seria'],
      }),
      line('luen', '……나도 동의해.', {
        emotion: 'determined',
        cast: ['luen', 'elodie'],
      }),
      line('elodie', '응. 스승님은 우리를 위해 7년 동안 함께해 주셨으니까.', {
        emotion: 'determined',
        cast: ['luen', 'elodie'],
      }),
      line('zeon', '……출발할 준비나 해.', {
        emotion: 'determined',
        cast: ['zeon'],
      }),
    ],
  },

  // ==================== SCENE 3 ====================
  {
    id: 'scene-3',
    part: '제1부',
    title: '장면 3. 스승의 마지막 편지',
    location: '아르켄의 연구실 · 숨겨진 나무 상자',
    bgType: 'study_room',
    bgmMood: 'orgel',
    rewardCoins: 3,
    lines: [
      line('narration', '다섯 제자는 스승이 남긴 단서를 찾기 위해 연구실을 샅샅이 뒤졌다. 그러던 중 엘로디가 책장 뒤쪽에서 다섯 개의 홈이 파인 자물쇠로 잠긴 나무 상자를 발견했다.', {
        item: 'box',
      }),
      line('elodie', '얘들아, 이거 좀 봐! 책장 뒤쪽에 숨겨져 있었어.', {
        emotion: 'happy',
        cast: ['elodie', 'luen'],
      }),
      line('seria', '다섯 개…….', {
        emotion: 'serious',
        cast: ['seria', 'zeon'],
      }),
      line('zeon', '우리 원소 문양이야.', {
        emotion: 'serious',
        cast: ['seria', 'zeon'],
      }),
      line('kairon', '그럼 우리가 열 수 있다는 거네?', {
        emotion: 'determined',
        cast: ['kairon', 'elodie'],
      }),
      line('narration', '다섯 제자는 각자의 원소 마법을 사용했다. 불꽃, 물방울, 바람, 작은 꽃, 푸른 전기가 자물쇠에 닿자 찰칵 소리와 함께 상자가 열렸다.', {
        sfx: 'magic_combo',
        transition: 'glow',
      }),
      line('narration', '그 안에는 편지 한 장과 작은 나침반 하나가 들어 있었다.', {
        sfx: 'click',
      }),
      line('luen', '오오! 이건 보물상자잖아!', {
        emotion: 'happy',
        cast: ['luen', 'seria'],
      }),
      line('seria', '조용히 해. 편지부터 읽어 보자.', {
        emotion: 'serious',
        cast: ['luen', 'seria'],
      }),
      line('arken', '사랑하는 나의 다섯 제자에게. 이 편지를 읽고 있다면, 아마 나는 이미 너희 곁에 없겠지.', {
        emotion: 'sad',
        cast: ['arken'],
      }),
      line('arken', '이 세상에는 단순히 불과 물, 바람과 대지, 번개만 존재하는 것이 아니다. 그보다 훨씬 오래되고, 훨씬 위험한 힘이 존재하지.', {
        emotion: 'serious',
        cast: ['arken'],
      }),
      line('arken', '너희에게 한 가지 부탁을 하고 싶구나. 절대로 혼자 움직이지 말 것. 서로를 믿을 것. 그리고……', {
        emotion: 'serious',
        cast: ['arken'],
      }),
      line('arken', '다섯 번째 문을 발견하더라도, 절대로 열지 마라.', {
        emotion: 'angry',
        cast: ['arken'],
        transition: 'flash',
      }),
      line('kairon', '다섯 번째 문?', {
        emotion: 'shocked',
        cast: ['kairon', 'seria'],
      }),
      line('seria', '다섯 번째 문이 뭔지는 모르겠지만, 스승님께서 굳이 경고하신 걸 보면 위험한 장소일 가능성이 높아.', {
        emotion: 'serious',
        cast: ['kairon', 'seria'],
      }),
      line('luen', '그럼 첫 번째부터 네 번째까지는 열어도 된다는 건가?', {
        emotion: 'smirk',
        cast: ['luen', 'seria'],
      }),
      line('seria', '그런 뜻이 아니잖아.', {
        emotion: 'angry',
        cast: ['luen', 'seria'],
      }),
      line('zeon', '이건 일반적인 나침반이 아니야. 북쪽이 아니라 숲의 바깥쪽을 가리키고 있어.', {
        emotion: 'serious',
        cast: ['zeon', 'kairon'],
        item: 'compass',
      }),
      line('narration', '그 순간 나침반의 바늘 끝에서 작은 빛이 나타나며 허공에 지도가 펼쳐졌고, 숲의 끝자락에서 붉은 점이 깜빡였다.', {
        sfx: 'chime',
        transition: 'glow',
      }),
      line('elodie', '옛날에 스승님께서 말씀하신 적이 있어. 숲의 끝에는 오래된 마을이 있다고.', {
        emotion: 'determined',
        cast: ['elodie', 'kairon'],
      }),
      line('kairon', '좋아. 첫 번째 목적지는 정해졌네! 나는 갈 거야. 그럼 출발이다!', {
        emotion: 'determined',
        pose: 'attack',
        cast: ['kairon', 'seria', 'luen', 'elodie', 'zeon'],
      }),
    ],
  },

  // ==================== SCENE 4 ====================
  {
    id: 'scene-4',
    part: '제1부',
    title: '장면 4. 출발 전날의 밤',
    location: '아르켄의 마법탑 · 각자의 밤',
    bgType: 'balcony_night',
    bgmMood: 'sad',
    rewardCoins: 2,
    lines: [
      line('narration', '출발은 다음 날 아침으로 정해졌다. 아르켄이 없는 마법탑에서 보내는 마지막 밤이었다.'),
      line('kairon', '스승님이라면…… 이런 상황에서 뭐라고 하셨을까. 분명히 또 쓸데없는 농담이나 하셨겠지.', {
        emotion: 'sad',
        cast: ['kairon'],
      }),
      line('seria', '다섯 번째 문……. 왜 하필 다섯 번째 문을 열지 말라고 하신 거지? 분명히 뭔가 숨기고 계셨어.', {
        emotion: 'serious',
        cast: ['seria'],
      }),
      line('luen', '아…… 내일부터는 이런 풍경도 못 보겠네. 뭐, 새로운 곳도 재밌겠지.', {
        emotion: 'happy',
        cast: ['luen'],
        sfx: 'magic_wind',
      }),
      line('elodie', '미안해, 꽃들아. 한동안 돌봐 주지 못할 것 같아. 꼭 다시 돌아올게.', {
        emotion: 'sad',
        cast: ['elodie'],
      }),
      line('narration', '마지막으로 제온은 어젯밤 아르켄을 보았던 탑의 가장 높은 곳에 서 있었다.'),
      line('zeon', '……어디로 간 거야. 스승님.', {
        emotion: 'sad',
        cast: ['zeon'],
        sfx: 'magic_lightning',
      }),
      line('narration', '잠시 후 제온은 탑의 지붕 끝에서 어젯밤에는 보이지 않던 다섯 원소의 문양과 짧은 글귀를 발견했다.'),
      line('system', "'빛이 사라진 곳에서, 그림자는 태어난다.'", {
        sfx: 'chime',
        transition: 'dark',
      }),
      line('narration', '제온은 그 문장을 한참 동안 바라보다가 아무에게도 말하지 않은 채 그곳을 떠났다.', {
        cast: ['zeon'],
        emotion: 'serious',
      }),
    ],
  },

  // ==================== SCENE 5 ====================
  {
    id: 'scene-5',
    part: '제2부 — 숲 너머의 세계',
    title: '장면 5. 새로운 여정의 시작',
    location: '마법탑 앞 · 출발의 아침',
    bgType: 'tower_exterior',
    bgmMood: 'bright',
    rewardCoins: 2,
    lines: [
      line('narration', '다음 날 아침. 다섯 제자는 마법탑 앞에 모였다. 그런데 루엔은 작은 가방 하나만 들고 있었다.'),
      line('seria', '루엔. 짐은 그게 전부야?', {
        emotion: 'worried',
        cast: ['seria', 'luen'],
      }),
      line('luen', '응!', {
        emotion: 'happy',
        cast: ['seria', 'luen'],
      }),
      line('seria', '물약은? 식량은? 지도는?', {
        emotion: 'angry',
        cast: ['seria', 'luen'],
      }),
      line('luen', '없어. 없어. ……그것도 없네?', {
        emotion: 'smirk',
        cast: ['seria', 'luen'],
      }),
      line('seria', '너는 대체 뭘 챙긴 거야?', {
        emotion: 'angry',
        cast: ['seria', 'luen'],
      }),
      line('luen', '간식!', {
        emotion: 'happy',
        cast: ['seria', 'luen'],
      }),
      line('kairon', '하하하! 그게 루엔이지!', {
        emotion: 'happy',
        cast: ['kairon', 'elodie'],
      }),
      line('elodie', '괜찮아. 내가 조금 더 챙겨 왔어.', {
        emotion: 'happy',
        cast: ['kairon', 'elodie'],
      }),
      line('kairon', '우리는 다섯이잖아. 스승님을 찾을 때까지!', {
        emotion: 'determined',
        pose: 'attack',
        cg: '/assets/story/cg-depart.png',
      }),
      line('narration', '다섯 명은 함께 손을 맞잡고 첫 번째 목적지를 향해 출발했다. 그리고 아무도 없는 연구실에서 책의 마지막 페이지가 저절로 넘어갔다.', {
        sfx: 'chime',
        transition: 'glow',
      }),
      line('system', "'다섯 개의 원소가 움직이기 시작했다.'", {
        sfx: 'chime',
      }),
    ],
  },

  // ==================== SCENE 6 ====================
  {
    id: 'scene-6',
    part: '제2부 — 숲 너머의 세계',
    title: '장면 6. 별빛의 숲',
    location: '별빛의 숲 깊은 곳',
    bgType: 'starlight_forest',
    bgmMood: 'battle',
    rewardCoins: 3,
    lines: [
      line('narration', '별빛의 숲을 걷던 다섯 제자. 갑자기 숲속의 바람이 멈추고 불길한 정적이 감돌았다.'),
      line('zeon', '……이상해. 바람이 없어.', {
        emotion: 'serious',
        cast: ['zeon', 'luen'],
      }),
      line('seria', '이상 현상이 발생한 것 같아.', {
        emotion: 'serious',
        cast: ['seria', 'elodie'],
      }),
      line('narration', '크르르르……! 나무 사이에서 온몸이 검은 안개로 뒤덮인 괴물이 튀어나왔다!', {
        sfx: 'rumble',
        transition: 'shake',
        cg: '/assets/story/cg-first-enemy.png',
        battle: 'forest_monster',
      }),
      line('luen', '으아아아! 뭐야 저거!', {
        emotion: 'shocked',
        cast: ['luen', 'seria'],
      }),
      line('kairon', '좋아! 오랜만에 실력 좀 발휘해 볼까! 화염구!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_fire',
        transition: 'flash',
        cast: ['kairon'],
      }),
      line('narration', '거대한 불꽃이 괴물을 덮쳤지만 괴물은 멀쩡했다. 오히려 땅을 내리쳐 돌조각을 날렸다!', {
        sfx: 'thud',
        transition: 'shake',
      }),
      line('elodie', '대지의 방패!', {
        emotion: 'determined',
        pose: 'shield',
        sfx: 'magic_earth',
        cast: ['elodie', 'luen'],
      }),
      line('zeon', '움직임을 멈춰. 전격.', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_lightning',
        transition: 'flash',
        cast: ['zeon', 'seria'],
      }),
      line('seria', '지금이야! 빙결의 고리!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_water',
        cast: ['zeon', 'seria'],
      }),
      line('luen', '마지막은 나한테 맡겨! 회오리 참격!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_wind',
        cast: ['luen', 'kairon'],
      }),
      line('kairon', '좋아! 끝내 주지! 화염 폭발!', {
        emotion: 'angry',
        pose: 'attack',
        sfx: 'boom',
        transition: 'flash',
        cast: ['kairon'],
      }),
      line('narration', '괴물이 쓰러진 자리에는 작은 검은 결정이 떨어져 있었고, 결정 내부의 뒤틀린 마력에서 수수께끼의 목소리가 흘러나왔다.', {
        sfx: 'static',
        item: 'crystal',
      }),
      line('mysterious', '……다섯…… 원소……. 찾아…… 왔구나……. 늦었어……. 그는…… 이미…….', {
        speakerDisplay: '정체불명의 목소리',
        emotion: 'mysterious',
        sfx: 'shatter',
        transition: 'dark',
        cast: ['mysterious'],
      }),
      line('zeon', '결정이 산산조각 났어. 스승님을 말하는 걸 가능성이 높아.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('seria', '우리가 생각했던 것보다 훨씬 복잡한 일이 벌어지고 있어.', {
        emotion: 'worried',
        cast: ['zeon', 'seria'],
      }),
    ],
  },

  // ==================== SCENE 7 ====================
  {
    id: 'scene-7',
    part: '제2부 — 숲 너머의 세계',
    title: '장면 7. 숲속의 작은 마을',
    location: '라일라 마을 · 작은 별 여관',
    bgType: 'village_laila',
    bgmMood: 'bright',
    rewardCoins: 2,
    lines: [
      line('narration', '괴물과의 전투를 마친 다섯 제자는 숲 근처의 작은 마을 라일라에 도착해 "작은 별" 여관으로 향했다.', {
        sfx: 'door_creak',
      }),
      line('kairon', '네! 여기서 제일 맛있는 음식 다섯 개 주세요!', {
        emotion: 'happy',
        cast: ['kairon', 'seria'],
      }),
      line('seria', '잠깐, 우리는 돈이…….', {
        emotion: 'worried',
        cast: ['kairon', 'seria'],
      }),
      line('narration', '카이론이 주머니를 뒤지자 동전 두 개만 나왔다. 결국 세리아가 준비한 돈으로 식사를 해결했다.'),
      line('luen', '하하하! 여행 첫날부터 굶게 생겼네!', {
        emotion: 'happy',
        cast: ['luen', 'kairon'],
      }),
      line('seria', '실례합니다. 혹시 최근에 이 근처에서 이상한 일이 있었나요?', {
        emotion: 'serious',
        cast: ['seria', 'villager'],
      }),
      line('villager', '최근 들어 숲에 들어간 사람들이 돌아오지 않고 있소. 밤이 되면 숲 북쪽의 폐허 근처에서 검은빛이 보인다는 것이오.', {
        speakerDisplay: '여관 주인',
        emotion: 'worried',
        cast: ['seria', 'villager'],
      }),
      line('luen', '……왠지 우리가 가야 할 것 같은 장소네.', {
        emotion: 'smirk',
        cast: ['luen', 'kairon'],
      }),
      line('zeon', '단서는 충분해.', {
        emotion: 'serious',
        cast: ['zeon', 'elodie'],
      }),
      line('villager', '젊은이들. 그곳에는 가지 않는 게 좋겠소. 이 세상에는 인간이 이해할 수 없는 것들이 있소.', {
        speakerDisplay: '여관 주인',
        emotion: 'sad',
        cast: ['villager'],
      }),
    ],
  },

  // ==================== SCENE 8 ====================
  {
    id: 'scene-8',
    part: '제2부 — 숲 너머의 세계',
    title: '장면 8. 이름 없는 손님',
    location: '작은 별 여관 · 깊은 밤',
    bgType: 'tavern_night',
    bgmMood: 'uneasy',
    rewardCoins: 3,
    lines: [
      line('narration', '저녁이 되었다. 여관의 문이 열리며 검은 망토에 후드를 쓴 손님이 들어와 구석 자리에 앉았다.', {
        sfx: 'door_creak',
      }),
      line('zeon', '……마력이 느껴지지 않아. 아니, 오히려 너무 이상해.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('mysterious', '……아르켄의 제자들인가. 역시…… 다섯 명 모두 살아 있었군.', {
        speakerDisplay: '정체불명의 손님',
        emotion: 'mysterious',
        cast: ['mysterious'],
      }),
      line('kairon', '스승님을 알아?! 그럼 어디에 있는데?!', {
        emotion: 'angry',
        pose: 'attack',
        sfx: 'magic_fire',
        cast: ['kairon', 'mysterious'],
      }),
      line('mysterious', '아르켄은 자신이 지켜야 할 것을 지키기 위해 스스로 사라졌다. 불의 제자여, 여전히 성급하구나.', {
        speakerDisplay: '정체불명의 손님',
        emotion: 'mysterious',
        cast: ['kairon', 'mysterious'],
      }),
      line('mysterious', '물의 제자는 모든 것을 의심하고, 바람의 제자는 아무것도 심각하게 생각하지 않지. 대지의 제자는 다른 사람을 걱정하고, 번개의 제자는 말없이 모든 것을 지켜본다.', {
        speakerDisplay: '정체불명의 손님',
        emotion: 'mysterious',
        cast: ['seria', 'mysterious'],
      }),
      line('narration', '손님은 다섯 원소 문양이 아닌, 검은색의 여섯 번째 문양이 새겨진 금속 조각을 꺼내 보였다.', {
        sfx: 'chime',
        transition: 'flash',
      }),
      line('mysterious', '숲의 북쪽 폐허로 가지 마라. 그곳에는…… 너희가 잃어버린 과거가 있다.', {
        speakerDisplay: '정체불명의 손님',
        emotion: 'mysterious',
        sfx: 'door_creak',
        transition: 'dark',
        cast: ['mysterious'],
      }),
      line('narration', '밖으로 뛰어 나갔지만 거리에는 아무도 없었다. 제온이 나침반을 확인하자 바늘은 여전히 북쪽을 가리키고 있었다.'),
      line('zeon', '……결정했어. 폐허로 간다.', {
        emotion: 'determined',
        cast: ['zeon', 'kairon'],
      }),
    ],
  },

  // ==================== SCENE 9 ====================
  {
    id: 'scene-9',
    part: '제3부 — 잠들어 있던 폐허',
    title: '장면 9. 금지된 장소',
    location: '숲 북쪽 · 고대 신전 입구',
    bgType: 'ancient_ruins',
    bgmMood: 'explore',
    rewardCoins: 3,
    lines: [
      line('narration', '다음 날 아침. 어두워진 숲 북쪽에서 다섯 개의 원소 문양이 새겨진 거대한 석조 문이 모습을 드러냈다.'),
      line('elodie', '이 문은…… 우리를 알아보는 것 같아.', {
        emotion: 'serious',
        cast: ['elodie', 'seria'],
      }),
      line('narration', '다섯 제자가 각자의 마력을 흘려보내자 쿠구구궁…… 거대한 문이 천천히 열렸다. 그 안에는 아르켄의 지팡이 문양이 새겨진 돌 제단이 있었다.', {
        sfx: 'rumble',
        transition: 'glow',
      }),
      line('narration', '그 순간, 쾅! 문이 저절로 닫히고 신전 벽에서 검은 안개가 흘러나왔다!', {
        sfx: 'thud',
        transition: 'shake',
      }),
      line('mysterious', '드디어…… 다섯 개의 원소가 한곳에 모였구나. 아르켄이 남긴 마지막 작품들…….', {
        speakerDisplay: '정체불명의 목소리',
        emotion: 'mysterious',
        cast: ['mysterious'],
      }),
      line('mysterious', '너희는 그저 제자라고 생각하고 있겠지. 하지만 너희는…… 열쇠다.', {
        speakerDisplay: '정체불명의 목소리',
        emotion: 'mysterious',
        transition: 'dark',
        cast: ['mysterious'],
      }),
    ],
  },

  // ==================== SCENE 10 ====================
  {
    id: 'scene-10',
    part: '제3부 — 잠들어 있던 폐허',
    title: '장면 10. 첫 번째 시련',
    location: '고대 신전 중앙 홀 · 보스전',
    bgType: 'temple_battle',
    bgmMood: 'battle',
    rewardCoins: 4,
    lines: [
      line('narration', '검은 안개 속에서 검은 갑옷을 두른 거대한 괴물이 나타나 다섯 제자를 덮쳤다!', {
        cg: '/assets/story/cg-monster-battle.png',
        battle: 'temple_boss',
      }),
      line('kairon', '크윽! 공격이 통하지 않아?!', {
        emotion: 'angry',
        pose: 'attack',
        sfx: 'thud',
        transition: 'shake',
        cast: ['kairon', 'seria'],
      }),
      line('zeon', '우리의 공격을 피하는 게 아니야. 마법을 흡수하고 있어.', {
        emotion: 'serious',
        cast: ['zeon', 'seria'],
      }),
      line('seria', '우리가 공격할수록 더 강해지고 있어!', {
        emotion: 'shocked',
        cast: ['zeon', 'seria'],
      }),
      line('elodie', '우리의 마법이 흡수되는 거라면…… 서로 다른 원소를 동시에 사용하는 건 어떨까?', {
        emotion: 'determined',
        cast: ['elodie', 'seria'],
      }),
      line('seria', '루엔이 바람으로 움직임을 제한하고, 엘로디가 땅을 고정해. 제온이 전기를 흘려보내면 내가 얼음으로 묶을게. 카이론이 마지막 공격을 해!', {
        emotion: 'determined',
        cast: ['seria', 'kairon'],
      }),
      line('luen', '질풍의 감옥!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_wind',
        cast: ['luen'],
      }),
      line('elodie', '대지의 속박!', {
        emotion: 'determined',
        pose: 'shield',
        sfx: 'magic_earth',
        cast: ['elodie'],
      }),
      line('zeon', '번개 사슬!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_lightning',
        transition: 'flash',
        cast: ['zeon'],
      }),
      line('seria', '절대 빙결!', {
        emotion: 'determined',
        pose: 'attack',
        sfx: 'magic_water',
        cast: ['seria'],
      }),
      line('kairon', '다섯 원소의 연계 마법! 별의 폭염!!', {
        emotion: 'angry',
        pose: 'attack',
        sfx: 'magic_combo',
        transition: 'flash',
        cast: ['kairon'],
      }),
      line('narration', '콰아아아아앙! 다섯 원소가 하나로 이어진 빛이 신전을 가득 채우며 괴물을 쓰러뜨렸다. 그 자리에는 작은 수정 하나가 남았다.', {
        sfx: 'boom',
        transition: 'glow',
      }),
    ],
  },

  // ==================== SCENE 11 ====================
  {
    id: 'scene-11',
    part: '제3부 — 잠들어 있던 폐허',
    title: '장면 11. 기억의 조각',
    location: '고대 신전 · 아르켄의 영상 기록',
    bgType: 'ancient_ruins',
    bgmMood: 'sad',
    rewardCoins: 3,
    lines: [
      line('narration', '수정이 공중으로 떠올라 빛의 영상을 비추었다. 그곳에는 조금 더 젊은 모습의 아르켄이 있었다.', {
        sfx: 'chime',
        transition: 'glow',
        cg: '/assets/story/cg-twist.png',
      }),
      line('arken', '그 힘을 깨워서는 안 됩니다. 그 아이들은 열쇠가 아닙니다. 그 아이들은…… 세상을 바꿀 수 있는 가능성입니다.', {
        emotion: 'serious',
        cast: ['arken'],
      }),
      line('narration', '영상 속 아르켄이 문득 고개를 돌려 다섯 제자를 바라보듯 말했다.'),
      line('arken', '카이론, 너무 앞서 나가지 말거라. 세리아, 모든 것을 혼자 이해하려 하지 말거라.', {
        emotion: 'happy',
        cast: ['arken', 'kairon', 'seria'],
      }),
      line('arken', '루엔, 가끔은 장난을 멈추고 주변을 바라보거라. 엘로디, 너 자신도 소중히 여겨야 한다. 제온, 침묵이 언제나 답은 아니란다.', {
        emotion: 'happy',
        cast: ['arken', 'elodie', 'zeon'],
      }),
      line('arken', '세상에는 오래전 봉인된 힘이 있다. 나는 그 힘을 다시 봉인하기 위해 떠났다. 누군가 봉인을 깨려고 하고 있다. 그자는…… 너희가 알고 있는 사람일 수도 있다.', {
        emotion: 'serious',
        sfx: 'static',
        transition: 'dark',
        cast: ['arken'],
      }),
    ],
  },

  // ==================== SCENE 12 ====================
  {
    id: 'scene-12',
    part: '제3부 — 잠들어 있던 폐허',
    title: '장면 12. 밝혀지지 않은 진실',
    location: '신전 깊은 곳 · 여섯 개의 문양',
    bgType: 'underground_gate',
    bgmMood: 'sad',
    rewardCoins: 3,
    lines: [
      line('narration', '영상이 끊기고 무거운 침묵이 남았다. 그때 신전 한쪽 벽이 움직이며 여섯 개의 문양이 새겨진 작은 문이 나타났다.', {
        sfx: 'click',
      }),
      line('seria', '여섯 번째 문양……. 아까 그 수상한 사람이 가지고 있던 것과 같아.', {
        emotion: 'shocked',
        cast: ['seria', 'zeon'],
      }),
      line('system', "'선택받은 자는 문을 열고, 잊힌 자는 그 문을 지킨다. 다섯 번째 문을 열지 마라.'", {
        sfx: 'chime',
      }),
      line('zeon', '멈춰. 스승님이 경고하신 장소야. 돌아가자.', {
        emotion: 'serious',
        cast: ['zeon', 'kairon'],
      }),
      line('mysterious', '……아르켄. 네 제자들이…… 드디어 도착했구나. 이제 시작일 뿐이다.', {
        speakerDisplay: '정체불명의 목소리',
        emotion: 'mysterious',
        transition: 'dark',
        cast: ['mysterious'],
      }),
    ],
  },

  // ==================== SCENE 13 ====================
  {
    id: 'scene-13',
    part: '제4부 — 다시 시작된 이야기',
    title: '장면 13. 돌아가는 길',
    location: '별빛의 숲 · 귀환길',
    bgType: 'starlight_forest',
    bgmMood: 'orgel',
    rewardCoins: 2,
    lines: [
      line('narration', '신전을 빠져나온 다섯 제자는 마을로 향하는 숲길을 따라 걸었다.'),
      line('zeon', '우리가 정말 스승님을 찾을 수 있을까.', {
        emotion: 'sad',
        cast: ['zeon', 'elodie'],
      }),
      line('elodie', '찾을 수 있을 거야. 스승님이 서로를 믿으라고 하셨잖아.', {
        emotion: 'happy',
        cast: ['zeon', 'elodie'],
      }),
      line('kairon', '맞아. 우리는 다섯 명이니까!', {
        emotion: 'happy',
        cast: ['kairon', 'luen'],
      }),
      line('luen', '내가 있으면 분위기가 좋아지잖아!', {
        emotion: 'happy',
        cast: ['kairon', 'luen'],
      }),
      line('seria', '……정말 시끄러운 두 사람이야.', {
        emotion: 'smirk',
        cast: ['seria', 'elodie'],
      }),
      line('narration', '다섯 제자의 웃음소리가 조용한 숲속으로 퍼져 나갔다. 그 순간만큼은 무거운 고민도 잠시 잊을 수 있었다.'),
    ],
  },

  // ==================== SCENE 14 ====================
  {
    id: 'scene-14',
    part: '제4부 — 다시 시작된 이야기',
    title: '장면 14. 마지막 불빛',
    location: '비어 있는 마법탑 · 아르켄의 연구실',
    bgType: 'study_room',
    bgmMood: 'uneasy',
    rewardCoins: 2,
    lines: [
      line('narration', '같은 시각, 아무도 없는 마법탑의 연구실. 다섯 원소의 펜던트가 다시 빛나며 허공에 어두운 문을 만들었다.', {
        sfx: 'chime',
        transition: 'glow',
      }),
      line('mysterious', '……다섯 명이 모두 모였군. 아르켄. 네가 지키려던 아이들이…… 이제 진실을 향해 다가가고 있다.', {
        speakerDisplay: '정체불명의 인물',
        emotion: 'mysterious',
        cast: ['mysterious'],
      }),
      line('mysterious', '지켜보는 것도 나쁘지 않겠지.', {
        speakerDisplay: '정체불명의 인물',
        emotion: 'smirk',
        cast: ['mysterious'],
      }),
      line('narration', "그는 오래된 마법 지팡이의 손잡이를 책상 위에 올려놓았다. 그 위에는 작은 글씨가 새겨져 있었다. '아르켄.'", {
        sfx: 'thud',
        transition: 'dark',
        item: 'staff',
      }),
    ],
  },

  // ==================== SCENE 15 ====================
  {
    id: 'scene-15',
    part: '제4부 — 다시 시작된 이야기',
    title: '장면 15. 새로운 목적지',
    location: '라일라 마을 · 여정의 준비',
    bgType: 'village_laila',
    bgmMood: 'bright',
    rewardCoins: 3,
    lines: [
      line('narration', '며칠 뒤. 세리아는 마을의 오래된 서고에서 신전의 문양이 가리키는 다음 장소를 찾아냈다.'),
      line('seria', '여기. 에르디온. 오래전 번성했던 마법 도시야. 고대 원소 마법에 대한 기록이 남아 있을 가능성이 있어.', {
        emotion: 'determined',
        cast: ['seria', 'kairon'],
      }),
      line('kairon', '좋아. 그럼 다음 목적지는 에르디온이다!', {
        emotion: 'determined',
        pose: 'attack',
        cast: ['kairon', 'luen'],
      }),
      line('luen', '새로운 모험이다!', {
        emotion: 'happy',
        cast: ['luen', 'elodie'],
      }),
      line('elodie', '다들 준비됐지?', {
        emotion: 'happy',
        cast: ['elodie', 'zeon'],
      }),
      line('zeon', '가자.', {
        emotion: 'determined',
        cast: ['kairon', 'seria', 'luen', 'elodie', 'zeon'],
      }),
      line('narration', '다섯 제자는 따뜻한 햇살을 받으며 마을을 떠났다. 에르디온이 아르켄이 숨겨 온 비밀의 중심이라는 것을 아직 알지 못한 채.'),
    ],
  },

  // ==================== EPILOGUE ====================
  {
    id: 'epilogue',
    part: '제1장 에필로그',
    title: '다섯 개의 빛',
    location: '빛조차 닿지 않는 깊은 지하',
    bgType: 'underground_gate',
    bgmMood: 'orchestra',
    rewardCoins: 5,
    lines: [
      line('narration', '세상 어딘가, 빛조차 닿지 않는 깊은 지하. 다섯 원소 문양이 새겨진 거대한 문 앞에서 정체불명의 인물이 검은 마력을 흘려보냈다.'),
      line('mysterious', '하나…… 둘…… 셋…… 넷…… 다섯.', {
        speakerDisplay: '정체불명의 인물',
        emotion: 'mysterious',
        sfx: 'chime',
        transition: 'glow',
        cast: ['mysterious'],
      }),
      line('narration', '다섯 개의 문양이 모두 빛나는 순간, 쿠구구궁…… 거대한 문이 아주 조금 움직였다.', {
        sfx: 'rumble',
        transition: 'shake',
      }),
      line('mysterious', '이제야…… 오랜 기다림이 끝나겠군. 그 아이들이야말로…… 아르켄이 남긴 가장 큰 실수이자, 마지막 희망이니까.', {
        speakerDisplay: '정체불명의 인물',
        emotion: 'mysterious',
        cast: ['mysterious'],
      }),
      line('narration', '쿵! 화면이 어두워지며 제1장이 막을 내린다.', {
        sfx: 'thud',
        transition: 'dark',
      }),
      line('system', '마법의 잔향 · 제1장. 사라진 마법사의 흔적 — TO BE CONTINUED...', {
        sfx: 'chime',
        transition: 'title_card',
        cg: '/assets/story/cg-ending.png',
      }),
    ],
  },
];
