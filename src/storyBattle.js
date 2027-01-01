const HERO_DEFS = [
  {
    id: 'kairon',
    name: '카이론',
    skillName: '화염 폭발',
    element: 'fire',
    color: '#fb7185',
    sprite: '/assets/story-kairon.png',
    portrait: '/assets/story/expr-kairon-serious.png',
    fx: '/assets/story/fx-fire.png',
    sfx: 'magic_fire',
    maxHp: 460,
    atk: 38,
    cooldown: 5.0,
  },
  {
    id: 'seria',
    name: '세리아',
    skillName: '빙결 치유',
    element: 'water',
    color: '#60a5fa',
    sprite: '/assets/story-seria.png',
    portrait: '/assets/story/expr-seria-serious.png',
    fx: '/assets/story/fx-water.png',
    sfx: 'magic_water',
    maxHp: 430,
    atk: 30,
    cooldown: 6.2,
  },
  {
    id: 'luen',
    name: '루엔',
    skillName: '회오리 참격',
    element: 'wind',
    color: '#34d399',
    sprite: '/assets/story-luen.png',
    portrait: '/assets/story/expr-luen-serious.png',
    fx: '/assets/story/fx-wind.png',
    sfx: 'magic_wind',
    maxHp: 410,
    atk: 35,
    cooldown: 4.5,
  },
  {
    id: 'elodie',
    name: '엘로디',
    skillName: '대지의 방패',
    element: 'earth',
    color: '#a3e635',
    sprite: '/assets/story-elodie.png',
    portrait: '/assets/story/expr-elodie-serious.png',
    fx: '/assets/story/fx-earth.png',
    sfx: 'magic_earth',
    maxHp: 520,
    atk: 28,
    cooldown: 6.5,
  },
  {
    id: 'zeon',
    name: '제온',
    skillName: '번개 사슬',
    element: 'lightning',
    color: '#c084fc',
    sprite: '/assets/story-zeon.png',
    portrait: '/assets/story/expr-zeon-serious.png',
    fx: '/assets/story/fx-lightning.png',
    sfx: 'magic_lightning',
    maxHp: 440,
    atk: 42,
    cooldown: 5.5,
  },
];

const ENCOUNTER_CONFIGS = {
  forest_monster: {
    title: '별빛의 숲 · 오염된 괴수 습격!',
    bg: '/assets/story/bg-forest.png',
    rewardCoins: 2,
    enemies: [
      {
        id: 'wolf-1',
        name: '그림자 늑대',
        sprite: '/assets/story/monster-wolf.png',
        maxHp: 340,
        atk: 24,
        isBoss: false,
      },
      {
        id: 'forest-boss',
        name: '오염된 숲의 괴수',
        sprite: '/assets/story/monster-boss.png',
        maxHp: 920,
        atk: 42,
        isBoss: true,
      },
      {
        id: 'wolf-2',
        name: '그림자 늑대',
        sprite: '/assets/story/monster-wolf.png',
        maxHp: 340,
        atk: 24,
        isBoss: false,
      },
    ],
  },
  temple_boss: {
    title: '고대 신전 · 마력 흡수 괴수!',
    bg: '/assets/story/bg-boss-arena.png',
    rewardCoins: 3,
    enemies: [
      {
        id: 'wisp-1',
        name: '어둠의 결정',
        sprite: '/assets/story/monster-wisp.png',
        maxHp: 460,
        atk: 30,
        isBoss: false,
      },
      {
        id: 'temple-boss',
        name: '뒤틀린 신전의 수호자',
        sprite: '/assets/story/monster-boss.png',
        maxHp: 1450,
        atk: 54,
        isBoss: true,
      },
      {
        id: 'wisp-2',
        name: '어둠의 결정',
        sprite: '/assets/story/monster-wisp.png',
        maxHp: 460,
        atk: 30,
        isBoss: false,
      },
    ],
  },
};

/**
 * Cookie Run: Kingdom-style 5-mage squad auto-battle + skill card combat.
 */
export function createStoryBattle({ audio }) {
  const overlay = document.getElementById('battle-overlay');
  const stageEl = document.getElementById('battle-stage');
  const titleEl = document.getElementById('battle-title');
  const autoBtn = document.getElementById('battle-auto-btn');
  const comboBtn = document.getElementById('battle-combo-btn');
  const comboFillEl = document.getElementById('battle-combo-fill');
  const heroesLayer = document.getElementById('battle-heroes');
  const enemiesLayer = document.getElementById('battle-enemies');
  const fxLayer = document.getElementById('battle-fx-layer');
  const floatTextLayer = document.getElementById('battle-float-layer');
  const skillBar = document.getElementById('battle-skill-bar');
  const skillCalloutEl = document.getElementById('battle-skill-callout');
  const resultModal = document.getElementById('battle-result-modal');
  const resultTitleEl = document.getElementById('battle-result-title');
  const resultDescEl = document.getElementById('battle-result-desc');
  const resultRetryBtn = document.getElementById('battle-retry-btn');
  const resultContinueBtn = document.getElementById('battle-continue-btn');

  let active = false;
  let autoSkill = false;
  let currentEncounterKey = 'forest_monster';
  let onVictoryCb = null;
  let rafId = 0;
  let lastTime = 0;

  let heroes = [];
  let enemies = [];
  let comboCharge = 0; // 0..100
  let hasteTimer = 0;
  let battleFinished = false;

  const heroEls = new Map();
  const enemyEls = new Map();
  const skillEls = new Map();

  function spawnFloatText(targetEl, text, kind = 'dmg') {
    if (!targetEl || !floatTextLayer) return;
    const stageRect = stageEl.getBoundingClientRect();
    const rect = targetEl.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = `battle-float-text battle-float-text--${kind}`;
    el.textContent = text;
    el.style.left = `${rect.left - stageRect.left + rect.width * 0.5 + (Math.random() - 0.5) * 32}px`;
    el.style.top = `${rect.top - stageRect.top + rect.height * 0.25}px`;
    floatTextLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 750);
  }

  function spawnSkillFx(fxSrc, targetEl) {
    if (!fxLayer) return;
    const stageRect = stageEl.getBoundingClientRect();
    const rect = targetEl
      ? targetEl.getBoundingClientRect()
      : enemiesLayer.getBoundingClientRect();
    const img = document.createElement('img');
    img.src = fxSrc;
    img.alt = '';
    img.className = 'battle-fx-burst';
    img.style.left = `${rect.left - stageRect.left + rect.width * 0.5}px`;
    img.style.top = `${rect.top - stageRect.top + rect.height * 0.45}px`;
    fxLayer.appendChild(img);
    window.setTimeout(() => img.remove(), 680);
  }

  function showCallout(text, color = '#fde047') {
    if (!skillCalloutEl) return;
    skillCalloutEl.textContent = text;
    skillCalloutEl.style.borderColor = color;
    skillCalloutEl.hidden = false;
    skillCalloutEl.classList.remove('show');
    void skillCalloutEl.offsetWidth;
    skillCalloutEl.classList.add('show');
    window.setTimeout(() => {
      skillCalloutEl.hidden = true;
    }, 950);
  }

  function updateUnitBars() {
    for (const h of heroes) {
      const refs = heroEls.get(h.id);
      if (!refs) continue;
      const pct = Math.max(0, (h.hp / h.maxHp) * 100);
      refs.hpFill.style.width = `${pct}%`;
      refs.shieldBar.style.width = `${Math.min(100, (h.shield / h.maxHp) * 100)}%`;
      refs.root.classList.toggle('dead', h.hp <= 0);
    }

    for (const e of enemies) {
      const refs = enemyEls.get(e.id);
      if (!refs) continue;
      const pct = Math.max(0, (e.hp / e.maxHp) * 100);
      refs.hpFill.style.width = `${pct}%`;
      refs.root.classList.toggle('dead', e.hp <= 0);
      refs.root.classList.toggle('frozen', e.stunTimer > 0);
    }

    for (const h of heroes) {
      const sref = skillEls.get(h.id);
      if (!sref) continue;
      const ready = h.hp > 0 && h.cdRemaining <= 0 && !battleFinished;
      const ratio = Math.max(0, Math.min(1, h.cdRemaining / h.cooldown));
      sref.cdMask.style.height = `${ratio * 100}%`;
      sref.cdText.textContent =
        h.hp <= 0 ? '기절' : h.cdRemaining > 0 ? `${h.cdRemaining.toFixed(1)}` : 'READY';
      sref.card.disabled = !ready;
      sref.card.classList.toggle('ready', ready);
    }

    if (comboFillEl) {
      comboFillEl.style.width = `${Math.min(100, comboCharge)}%`;
    }
    if (comboBtn) {
      const comboReady = comboCharge >= 100 && !battleFinished;
      comboBtn.disabled = !comboReady;
      comboBtn.classList.toggle('ready', comboReady);
    }
  }

  function getAliveEnemies() {
    return enemies.filter((e) => e.hp > 0);
  }

  function getAliveHeroes() {
    return heroes.filter((h) => h.hp > 0);
  }

  function damageEnemy(enemy, amount, isCrit = false) {
    if (!enemy || enemy.hp <= 0) return;
    enemy.hp = Math.max(0, enemy.hp - Math.round(amount));
    const refs = enemyEls.get(enemy.id);
    if (refs) {
      refs.root.classList.remove('hit');
      void refs.root.offsetWidth;
      refs.root.classList.add('hit');
      spawnFloatText(
        refs.root,
        isCrit ? `CRIT -${Math.round(amount)}` : `-${Math.round(amount)}`,
        isCrit ? 'crit' : 'dmg'
      );
    }
  }

  function damageHero(hero, amount) {
    if (!hero || hero.hp <= 0) return;
    let remaining = Math.round(amount);
    if (hero.shield > 0) {
      const absorbed = Math.min(hero.shield, remaining);
      hero.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) {
      hero.hp = Math.max(0, hero.hp - remaining);
    }
    const refs = heroEls.get(hero.id);
    if (refs) {
      refs.root.classList.remove('hit');
      void refs.root.offsetWidth;
      refs.root.classList.add('hit');
      spawnFloatText(
        refs.root,
        remaining > 0 ? `-${remaining}` : '방어!',
        remaining > 0 ? 'enemy' : 'shield'
      );
    }
  }

  function castHeroSkill(hero) {
    if (battleFinished || hero.hp <= 0 || hero.cdRemaining > 0) return;
    const aliveEnemies = getAliveEnemies();
    if (aliveEnemies.length === 0) return;

    hero.cdRemaining = hero.cooldown;
    comboCharge = Math.min(100, comboCharge + 24);
    audio.playSfx(hero.sfx);
    showCallout(`${hero.name} · ${hero.skillName}!`, hero.color);

    const heroRefs = heroEls.get(hero.id);
    if (heroRefs) {
      heroRefs.root.classList.remove('lunge');
      void heroRefs.root.offsetWidth;
      heroRefs.root.classList.add('lunge');
    }

    const frontTarget = aliveEnemies[0];
    const bossTarget = aliveEnemies.find((e) => e.isBoss) || frontTarget;

    if (hero.id === 'kairon') {
      // AoE Fire Explosion
      for (const e of aliveEnemies) {
        const er = enemyEls.get(e.id);
        if (er) spawnSkillFx(hero.fx, er.root);
        damageEnemy(e, hero.atk * 3.1, true);
      }
    } else if (hero.id === 'seria') {
      // Water AoE + Team Heal + Brief Freeze
      for (const e of aliveEnemies) {
        const er = enemyEls.get(e.id);
        if (er) spawnSkillFx(hero.fx, er.root);
        damageEnemy(e, hero.atk * 2.1, false);
        e.stunTimer = Math.max(e.stunTimer, 1.4);
      }
      for (const ally of getAliveHeroes()) {
        const healAmt = 95;
        ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        const hr = heroEls.get(ally.id);
        if (hr) spawnFloatText(hr.root, `+${healAmt}`, 'heal');
      }
    } else if (hero.id === 'luen') {
      // Wind Multi-Slash + Team Haste
      hasteTimer = 4.0;
      for (const e of aliveEnemies) {
        const er = enemyEls.get(e.id);
        if (er) spawnSkillFx(hero.fx, er.root);
        damageEnemy(e, hero.atk * 2.6, true);
      }
    } else if (hero.id === 'elodie') {
      // Team Earth Shield + Strike
      for (const ally of getAliveHeroes()) {
        ally.shield = Math.min(ally.maxHp * 0.5, ally.shield + 140);
        const hr = heroEls.get(ally.id);
        if (hr) spawnFloatText(hr.root, '보호막 +140', 'shield');
      }
      const er = enemyEls.get(frontTarget.id);
      if (er) spawnSkillFx(hero.fx, er.root);
      damageEnemy(frontTarget, hero.atk * 2.5, false);
    } else if (hero.id === 'zeon') {
      // High Single-Target Pierce + Stun on Boss
      const er = enemyEls.get(bossTarget.id);
      if (er) spawnSkillFx(hero.fx, er.root);
      damageEnemy(bossTarget, hero.atk * 4.2, true);
      bossTarget.stunTimer = Math.max(bossTarget.stunTimer, 2.0);
    }

    updateUnitBars();
    checkBattleEnd();
  }

  function castFiveElementCombo() {
    if (battleFinished || comboCharge < 100) return;
    const aliveEnemies = getAliveEnemies();
    if (aliveEnemies.length === 0) return;

    comboCharge = 0;
    audio.playSfx('magic_combo');
    showCallout('✨ 다섯 원소의 연계 마법! 별의 폭염!', '#fde047');

    HERO_DEFS.forEach((hd) => {
      const target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
      const er = enemyEls.get(target.id);
      if (er) spawnSkillFx(hd.fx, er.root);
    });

    for (const e of aliveEnemies) {
      damageEnemy(e, 240, true);
      e.stunTimer = Math.max(e.stunTimer, 1.8);
    }

    updateUnitBars();
    checkBattleEnd();
  }

  function checkBattleEnd() {
    if (battleFinished) return;
    const aliveE = getAliveEnemies();
    const aliveH = getAliveHeroes();

    if (aliveE.length === 0) {
      battleFinished = true;
      audio.playSfx('chime');
      const cfg = ENCOUNTER_CONFIGS[currentEncounterKey];
      resultTitleEl.textContent = '전투 승리!';
      resultDescEl.textContent = `다섯 원소 마법사의 힘으로 괴물을 물리쳤습니다! (+${cfg.rewardCoins} 코인)`;
      resultRetryBtn.hidden = true;
      resultContinueBtn.hidden = false;
      resultModal.hidden = false;
    } else if (aliveH.length === 0) {
      battleFinished = true;
      audio.playSfx('thud');
      resultTitleEl.textContent = '전투 패배…';
      resultDescEl.textContent = '스킬을 조합해 다시 도전해 보세요!';
      resultRetryBtn.hidden = false;
      resultContinueBtn.hidden = true;
      resultModal.hidden = false;
    }
  }

  function renderArena() {
    const cfg = ENCOUNTER_CONFIGS[currentEncounterKey];
    titleEl.textContent = cfg.title;
    stageEl.style.background = `linear-gradient(180deg, rgba(2, 6, 23, 0.25), rgba(2, 6, 23, 0.55)), url("${cfg.bg}") center / cover no-repeat`;

    heroesLayer.innerHTML = '';
    enemiesLayer.innerHTML = '';
    skillBar.innerHTML = '';
    fxLayer.innerHTML = '';
    floatTextLayer.innerHTML = '';
    heroEls.clear();
    enemyEls.clear();
    skillEls.clear();

    heroes.forEach((h, idx) => {
      const unit = document.createElement('div');
      unit.className = `battle-unit battle-unit--hero row-${idx % 2}`;
      unit.innerHTML = `
        <div class="battle-hp-wrap">
          <div class="battle-hp-bar"><div class="battle-hp-fill"></div><div class="battle-shield-fill"></div></div>
          <span class="battle-unit-name">${h.name}</span>
        </div>
        <img src="${h.sprite}" alt="${h.name}" class="battle-unit-img" draggable="false" />
      `;
      heroesLayer.appendChild(unit);
      heroEls.set(h.id, {
        root: unit,
        hpFill: unit.querySelector('.battle-hp-fill'),
        shieldBar: unit.querySelector('.battle-shield-fill'),
      });

      // Cookie Run Kingdom Skill Card
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'battle-skill-card';
      card.style.setProperty('--skill-color', h.color);
      card.innerHTML = `
        <img src="${h.portrait}" alt="${h.name}" class="battle-skill-portrait" />
        <img src="${h.fx}" alt="" class="battle-skill-fx-icon" />
        <div class="battle-skill-cd-mask"></div>
        <span class="battle-skill-cd-text">READY</span>
        <span class="battle-skill-label">${h.skillName}</span>
      `;
      card.addEventListener('click', () => castHeroSkill(h));
      skillBar.appendChild(card);
      skillEls.set(h.id, {
        card,
        cdMask: card.querySelector('.battle-skill-cd-mask'),
        cdText: card.querySelector('.battle-skill-cd-text'),
      });
    });

    enemies.forEach((e) => {
      const unit = document.createElement('div');
      unit.className = `battle-unit battle-unit--enemy ${e.isBoss ? 'is-boss' : ''}`;
      unit.innerHTML = `
        <div class="battle-hp-wrap">
          <div class="battle-hp-bar battle-hp-bar--enemy"><div class="battle-hp-fill"></div></div>
          <span class="battle-unit-name">${e.name}</span>
        </div>
        <img src="${e.sprite}" alt="${e.name}" class="battle-unit-img" draggable="false" />
      `;
      enemiesLayer.appendChild(unit);
      enemyEls.set(e.id, {
        root: unit,
        hpFill: unit.querySelector('.battle-hp-fill'),
      });
    });

    updateUnitBars();
  }

  function setupBattle(encounterKey) {
    currentEncounterKey = ENCOUNTER_CONFIGS[encounterKey]
      ? encounterKey
      : 'forest_monster';
    const cfg = ENCOUNTER_CONFIGS[currentEncounterKey];

    heroes = HERO_DEFS.map((d, i) => ({
      ...d,
      hp: d.maxHp,
      shield: 0,
      cdRemaining: i * 0.4,
      atkTimer: 0.4 + i * 0.22,
    }));

    enemies = cfg.enemies.map((e, i) => ({
      ...e,
      hp: e.maxHp,
      stunTimer: 0,
      atkTimer: 1.5 + i * 0.45,
    }));

    comboCharge = 25;
    hasteTimer = 0;
    battleFinished = false;
    resultModal.hidden = true;
    renderArena();
  }

  function tick(now) {
    if (!active) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!battleFinished) {
      if (hasteTimer > 0) hasteTimer = Math.max(0, hasteTimer - dt);
      const atkRateMult = hasteTimer > 0 ? 1.45 : 1.0;

      // Hero auto-attacks & cooldowns
      for (const h of heroes) {
        if (h.hp <= 0) continue;
        if (h.cdRemaining > 0) {
          h.cdRemaining = Math.max(0, h.cdRemaining - dt);
        }
        if (autoSkill && h.cdRemaining <= 0) {
          castHeroSkill(h);
          if (battleFinished) break;
        }

        h.atkTimer -= dt * atkRateMult;
        if (h.atkTimer <= 0) {
          h.atkTimer = 1.25;
          const aliveE = getAliveEnemies();
          if (aliveE.length > 0) {
            const target = aliveE[0];
            const hr = heroEls.get(h.id);
            if (hr) {
              hr.root.classList.remove('lunge');
              void hr.root.offsetWidth;
              hr.root.classList.add('lunge');
            }
            const er = enemyEls.get(target.id);
            if (er) spawnSkillFx(h.fx, er.root);
            damageEnemy(target, h.atk, false);
            comboCharge = Math.min(100, comboCharge + 5);
            checkBattleEnd();
          }
        }
      }

      if (!battleFinished && autoSkill && comboCharge >= 100) {
        castFiveElementCombo();
      }

      // Enemy auto-attacks
      if (!battleFinished) {
        for (const e of enemies) {
          if (e.hp <= 0) continue;
          if (e.stunTimer > 0) {
            e.stunTimer = Math.max(0, e.stunTimer - dt);
            continue;
          }
          e.atkTimer -= dt;
          if (e.atkTimer <= 0) {
            e.atkTimer = e.isBoss ? 2.1 : 2.5;
            const aliveH = getAliveHeroes();
            if (aliveH.length > 0) {
              const target =
                aliveH[Math.floor(Math.random() * Math.min(2, aliveH.length))];
              const er = enemyEls.get(e.id);
              if (er) {
                er.root.classList.remove('lunge-left');
                void er.root.offsetWidth;
                er.root.classList.add('lunge-left');
              }
              damageHero(target, e.atk);
              checkBattleEnd();
            }
          }
        }
      }

      updateUnitBars();
    }

    rafId = requestAnimationFrame(tick);
  }

  function start(encounterKey, onVictory) {
    active = true;
    onVictoryCb = onVictory;
    autoBtn.classList.toggle('active', autoSkill);
    autoBtn.textContent = autoSkill ? 'AUTO ON' : 'AUTO OFF';
    overlay.hidden = false;
    setupBattle(encounterKey);
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    overlay.hidden = true;
  }

  autoBtn.addEventListener('click', () => {
    autoSkill = !autoSkill;
    autoBtn.classList.toggle('active', autoSkill);
    autoBtn.textContent = autoSkill ? 'AUTO ON' : 'AUTO OFF';
  });

  comboBtn.addEventListener('click', castFiveElementCombo);

  resultRetryBtn.addEventListener('click', () => {
    setupBattle(currentEncounterKey);
  });

  resultContinueBtn.addEventListener('click', () => {
    const cfg = ENCOUNTER_CONFIGS[currentEncounterKey];
    stop();
    if (typeof onVictoryCb === 'function') {
      onVictoryCb(cfg ? cfg.rewardCoins : 2);
    }
  });

  return {
    start,
    stop,
    isActive: () => active,
  };
}
