const SPRITE_CHARACTERS = {
  arken: {
    src: '/assets/story-arken.png',
    name: '아르켄',
    aura: '#fcd34d',
    rim: 'rgba(253, 224, 71, 0.72)',
    badge: '✨',
  },
  kairon: {
    src: '/assets/story-kairon.png',
    name: '카이론',
    aura: '#fb7185',
    rim: 'rgba(249, 115, 22, 0.78)',
    badge: '🔥',
  },
  seria: {
    src: '/assets/story-seria.png',
    name: '세리아',
    aura: '#60a5fa',
    rim: 'rgba(56, 189, 248, 0.78)',
    badge: '💧',
  },
  luen: {
    src: '/assets/story-luen.png',
    name: '루엔',
    aura: '#34d399',
    rim: 'rgba(52, 211, 153, 0.78)',
    badge: '🍃',
  },
  elodie: {
    src: '/assets/story-elodie.png',
    name: '엘로디',
    aura: '#a3e635',
    rim: 'rgba(163, 230, 53, 0.78)',
    badge: '🌱',
  },
  zeon: {
    src: '/assets/story-zeon.png',
    name: '제온',
    aura: '#c084fc',
    rim: 'rgba(168, 85, 247, 0.82)',
    badge: '⚡',
  },
};

const EXPR_CHARS = new Set(['kairon', 'seria', 'luen', 'elodie', 'zeon']);

export function getDialogueExpressionUrl(charId, emotion = 'normal') {
  if (!EXPR_CHARS.has(charId)) return null;
  let slot = 'normal';
  if (emotion === 'happy' || emotion === 'smirk') slot = 'happy';
  else if (emotion === 'shocked' || emotion === 'worried') slot = 'shocked';
  else if (
    emotion === 'serious' ||
    emotion === 'angry' ||
    emotion === 'determined' ||
    emotion === 'sad'
  ) {
    slot = 'serious';
  }
  return `/assets/story/expr-${charId}-${slot}.png`;
}

export const STORY_ITEMS = {
  pendant: {
    src: '/assets/story/item-pendant.png',
    name: '오각 원소 펜던트',
    desc: '다섯 원소의 빛이 담긴 은색 펜던트',
  },
  tome: {
    src: '/assets/story/item-tome.png',
    name: '아르켄의 고대 마도서',
    desc: '고대 원소 마법과 비밀이 기록된 서적',
  },
  compass: {
    src: '/assets/story/item-compass.png',
    name: '원소 나침반',
    desc: '숨겨진 마법의 목적지를 가리키는 나침반',
  },
  staff: {
    src: '/assets/story/item-staff.png',
    name: '아르켄의 천체 지팡이',
    desc: '다섯 원소를 조율하던 대마법사의 지팡이',
  },
  crystal: {
    src: '/assets/story/item-crystal.png',
    name: '어둠의 마력 결정',
    desc: '뒤틀린 마력과 수수께끼의 목소리가 깃든 결정',
  },
  box: {
    src: '/assets/story/item-box.png',
    name: '고대 나무 상자',
    desc: '다섯 원소의 힘으로만 열리는 비밀 상자',
  },
};

export const MAGIC_EFFECT_ASSETS = {
  magic_fire: ['/assets/story/fx-fire.png'],
  magic_water: ['/assets/story/fx-water.png'],
  magic_wind: ['/assets/story/fx-wind.png'],
  magic_earth: ['/assets/story/fx-earth.png'],
  magic_lightning: ['/assets/story/fx-lightning.png'],
  magic_combo: [
    '/assets/story/fx-fire.png',
    '/assets/story/fx-water.png',
    '/assets/story/fx-wind.png',
    '/assets/story/fx-earth.png',
    '/assets/story/fx-lightning.png',
  ],
};

const EMOTION_REACTIONS = {
  happy: '♪',
  angry: '💢',
  shocked: '❗',
  worried: '💧',
  sad: '...',
  determined: '⚡',
  smirk: '😏',
  mysterious: '🌑',
};

const SVG_FALLBACK_THEMES = {
  mysterious: {
    hair: '#1f1235',
    hairShade: '#0f071f',
    skin: '#1e1633',
    eye: '#ef4444',
    cloak: '#181029',
    trim: '#7e22ce',
    aura: '#a855f7',
    badge: '🌑',
  },
  villager: {
    hair: '#92400e',
    hairShade: '#78350f',
    skin: '#fce3cf',
    eye: '#78350f',
    cloak: '#b45309',
    trim: '#fde68a',
    aura: '#fbbf24',
    badge: '🏮',
  },
};

function renderFallbackSvg(charId, emotion = 'normal', pose = 'stand') {
  const t = SVG_FALLBACK_THEMES[charId] || SVG_FALLBACK_THEMES.villager;
  const isMysterious = charId === 'mysterious';
  const isAttack = pose === 'attack' || pose === 'shield';

  return `
    <svg viewBox="0 0 160 185" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="aura-${charId}" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stop-color="${t.aura}" stop-opacity="${isAttack ? '0.68' : '0.35'}"/>
          <stop offset="100%" stop-color="${t.aura}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="80" cy="86" r="72" fill="url(#aura-${charId})"/>
      ${
        isMysterious
          ? `<path d="M26 158 C24 90 38 30 80 28 C122 30 136 90 134 158 Z" fill="${t.cloak}" stroke="${t.trim}" stroke-width="2"/>`
          : `<path d="M40 72 C38 96 42 115 52 124 L108 124 C118 115 122 96 120 72 Z" fill="${t.hairShade}"/>`
      }
      <path d="M22 182 C26 134 48 122 80 122 C112 122 134 134 138 182 Z" fill="${t.cloak}"/>
      <path d="M52 124 L80 148 L108 124" fill="none" stroke="${t.trim}" stroke-width="4" stroke-linecap="round"/>
      <rect x="70" y="106" width="20" height="22" rx="8" fill="${t.skin}"/>
      <ellipse cx="80" cy="82" rx="34" ry="37" fill="${t.skin}"/>
      ${
        isMysterious
          ? `<ellipse cx="63" cy="83" rx="6.5" ry="4.5" fill="#090314"/>
             <ellipse cx="97" cy="83" rx="6.5" ry="4.5" fill="#090314"/>
             <circle cx="63" cy="83" r="3.2" fill="${t.eye}"/>
             <circle cx="97" cy="83" r="3.2" fill="${t.eye}"/>
             <path d="M40 74 Q80 34 120 74 Q96 52 80 60 Q64 52 40 74 Z" fill="#0f071f"/>`
          : `<ellipse cx="63" cy="83" rx="6" ry="6.8" fill="#0f172a"/>
             <ellipse cx="97" cy="83" rx="6" ry="6.8" fill="#0f172a"/>
             <circle cx="63" cy="84" r="3.2" fill="${t.eye}"/>
             <circle cx="97" cy="84" r="3.2" fill="${t.eye}"/>
             <path d="M73 102 Q80 99 87 102" fill="none" stroke="#475569" stroke-width="2.4" stroke-linecap="round"/>
             <path d="M43 74 C44 42 64 32 80 32 C96 32 116 42 117 74 C105 56 92 52 80 58 C68 52 55 56 43 74 Z" fill="${t.hair}"/>`
      }
      <circle cx="132" cy="160" r="15" fill="rgba(15, 23, 42, 0.85)" stroke="${t.trim}" stroke-width="2"/>
      <text x="132" y="165" text-anchor="middle" font-size="15">${t.badge}</text>
    </svg>
  `;
}

export function renderCharacterPortraitHtml(
  charId,
  emotion = 'normal',
  pose = 'stand',
  isSpeaker = false
) {
  const sprite = SPRITE_CHARACTERS[charId];
  const reaction = isSpeaker ? EMOTION_REACTIONS[emotion] || '' : '';

  if (!sprite) {
    return `
      <div class="story-sprite-wrap emotion-${emotion} pose-${pose}">
        ${reaction ? `<span class="story-reaction-pill">${reaction}</span>` : ''}
        ${renderFallbackSvg(charId, emotion, pose)}
      </div>
    `;
  }

  return `
    <div class="story-sprite-wrap emotion-${emotion} pose-${pose}" style="--char-aura:${sprite.aura};--char-rim:${sprite.rim}">
      <div class="story-sprite-aura" aria-hidden="true"></div>
      ${reaction ? `<span class="story-reaction-pill">${reaction}</span>` : ''}
      <img src="${sprite.src}" alt="${sprite.name}" class="story-sprite-img" draggable="false" />
    </div>
  `;
}

export const SCENE_BG_IMAGES = {
  tower_exterior: '/assets/story/bg-tower.png',
  tower_hall: '/assets/story/bg-tower.png',
  study_room: '/assets/story/bg-study.png',
  balcony_night: '/assets/story/bg-vanish.png',
  starlight_forest: '/assets/story/bg-forest.png',
  village_laila: '/assets/story/bg-village.png',
  tavern_night: '/assets/story/bg-village.png',
  ancient_ruins: '/assets/story/bg-ruins.png',
  temple_battle: '/assets/story/bg-boss-arena.png',
  underground_gate: '/assets/story/bg-ruins.png',
};

export const SCENE_BG_STYLES = {
  tower_exterior: 'linear-gradient(180deg, #1d3557 0%, #2d6a4f 100%)',
  tower_hall: 'linear-gradient(180deg, #432818 0%, #2b1d0e 100%)',
  study_room: 'linear-gradient(180deg, #1e1b4b 0%, #1c1917 100%)',
  balcony_night: 'linear-gradient(180deg, #090d1f 0%, #0f172a 100%)',
  starlight_forest: 'linear-gradient(180deg, #064e3b 0%, #022c22 100%)',
  village_laila: 'linear-gradient(180deg, #0369a1 0%, #4d7c0f 100%)',
  tavern_night: 'linear-gradient(180deg, #29180d 0%, #1c0f08 100%)',
  ancient_ruins: 'linear-gradient(180deg, #1e1b4b 0%, #0f172a 100%)',
  temple_battle: 'linear-gradient(180deg, #18181b 0%, #09090b 100%)',
  underground_gate: 'linear-gradient(180deg, #030712 0%, #020617 100%)',
};
