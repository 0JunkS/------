import { CHARACTERS, STORY_SCENES } from './storyData.js';
import { StoryAudioEngine } from './storyAudio.js';
import {
  renderCharacterPortraitHtml,
  getDialogueExpressionUrl,
  STORY_ITEMS,
  MAGIC_EFFECT_ASSETS,
  SCENE_BG_IMAGES,
  SCENE_BG_STYLES,
} from './storyVisuals.js';
import { createStoryBattle } from './storyBattle.js';

const STORAGE_KEY = 'echo_of_magic_progress_v1';

const CANONICAL_ORDER = ['arken', 'kairon', 'seria', 'luen', 'elodie', 'zeon'];

function sortCastOrder(castIds) {
  return [...castIds].sort((a, b) => {
    const ia = CANONICAL_ORDER.indexOf(a);
    const ib = CANONICAL_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

/**
 * Cookie Run Kingdom-style interactive story player for "마법의 잔향 (THE ECHO OF MAGIC)".
 */
export function createStoryPlayer({ onRewardCoins, onClose }) {
  const audio = new StoryAudioEngine();
  const battle = createStoryBattle({ audio });

  const overlay = document.getElementById('story-overlay');
  const stageEl = document.getElementById('story-stage');
  const titleBannerEl = document.getElementById('story-title-banner');
  const titleBannerPartEl = document.getElementById('story-banner-part');
  const titleBannerNameEl = document.getElementById('story-banner-name');
  const titleBannerLocEl = document.getElementById('story-banner-loc');
  const flashEl = document.getElementById('story-fx-flash');
  const cgLayerEl = document.getElementById('story-cg-layer');
  const cgImgEl = document.getElementById('story-cg-img');
  const magicFxEl = document.getElementById('story-magic-fx');
  const itemPopupEl = document.getElementById('story-item-popup');
  const itemImgEl = document.getElementById('story-item-img');
  const itemNameEl = document.getElementById('story-item-name');
  const itemDescEl = document.getElementById('story-item-desc');
  const castContainer = document.getElementById('story-cast');

  const topChapterEl = document.getElementById('story-top-chapter');
  const topSceneEl = document.getElementById('story-top-scene');
  const topLocationEl = document.getElementById('story-top-location');

  const speakerPortraitWrap = document.getElementById('story-speaker-portrait');
  const speakerPortraitImg = document.getElementById('story-speaker-portrait-img');
  const speakerBadgeEl = document.getElementById('story-speaker-badge');
  const speakerNameEl = document.getElementById('story-speaker-name');
  const speakerAliasEl = document.getElementById('story-speaker-alias');
  const dialogueTextEl = document.getElementById('story-dialogue-text');
  const dialogueBoxEl = document.getElementById('story-dialogue-box');
  const nextArrowEl = document.getElementById('story-next-arrow');
  const progressEl = document.getElementById('story-progress-pill');

  const btnChapters = document.getElementById('story-btn-chapters');
  const btnVoice = document.getElementById('story-btn-voice');
  const btnBgm = document.getElementById('story-btn-bgm');
  const btnLog = document.getElementById('story-btn-log');
  const btnAuto = document.getElementById('story-btn-auto');
  const btnSkip = document.getElementById('story-btn-skip');
  const btnExit = document.getElementById('story-btn-exit');

  const logModal = document.getElementById('story-log-modal');
  const logListEl = document.getElementById('story-log-list');
  const logCloseBtn = document.getElementById('story-log-close');

  const chaptersModal = document.getElementById('story-chapters-modal');
  const chaptersListEl = document.getElementById('story-chapters-list');
  const chaptersCloseBtn = document.getElementById('story-chapters-close');

  const completeModal = document.getElementById('story-complete-modal');
  const completeTitleEl = document.getElementById('story-complete-title');
  const completeRewardEl = document.getElementById('story-complete-reward');
  const completeNextBtn = document.getElementById('story-complete-next');
  const completeIslandBtn = document.getElementById('story-complete-island');

  let isOpen = false;
  let autoPlay = true;
  let voiceOn = true;
  let bgmOn = true;

  let currentSceneIdx = 0;
  let currentLineIdx = 0;
  let isTyping = false;
  let typingTimer = 0;
  let autoAdvanceTimer = 0;
  let fullLineText = '';
  let logEntries = [];
  let completedSceneIds = loadCompletedScenes();

  function loadCompletedScenes() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch (_err) {
      // Ignore storage error
    }
    return new Set();
  }

  function saveCompletedScenes() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(completedSceneIds))
      );
    } catch (_err) {
      // Ignore storage error
    }
  }

  function clearTimers() {
    if (typingTimer) {
      window.clearInterval(typingTimer);
      typingTimer = 0;
    }
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = 0;
    }
  }

  function syncButtons() {
    btnAuto.classList.toggle('active', autoPlay);
    btnAuto.textContent = autoPlay ? 'AUTO ON' : 'AUTO OFF';
    btnVoice.classList.toggle('active', voiceOn);
    btnVoice.textContent = voiceOn ? '음성 ON' : '음성 OFF';
    btnBgm.classList.toggle('active', bgmOn);
    btnBgm.textContent = bgmOn ? 'BGM ON' : 'BGM OFF';
  }

  function triggerTransitionFx(transition, scene) {
    stageEl.classList.remove('fx-shake', 'fx-dark', 'fx-glow');
    flashEl.classList.remove('active');

    if (transition === 'shake') {
      void stageEl.offsetWidth;
      stageEl.classList.add('fx-shake');
      window.setTimeout(() => stageEl.classList.remove('fx-shake'), 480);
    } else if (transition === 'flash') {
      void flashEl.offsetWidth;
      flashEl.classList.add('active');
      window.setTimeout(() => flashEl.classList.remove('active'), 360);
    } else if (transition === 'dark') {
      stageEl.classList.add('fx-dark');
    } else if (transition === 'glow') {
      stageEl.classList.add('fx-glow');
    } else if (transition === 'title_card' && scene) {
      titleBannerPartEl.textContent = scene.part;
      titleBannerNameEl.textContent = scene.title;
      titleBannerLocEl.textContent = scene.location;
      titleBannerEl.hidden = false;
      titleBannerEl.classList.remove('show');
      void titleBannerEl.offsetWidth;
      titleBannerEl.classList.add('show');
      window.setTimeout(() => {
        titleBannerEl.classList.remove('show');
        titleBannerEl.hidden = true;
      }, 2200);
    }
  }

  function renderCast(entry) {
    const rawCast =
      entry.cast && entry.cast.length > 0
        ? entry.cast
        : entry.speaker !== 'narration' && entry.speaker !== 'system'
        ? [entry.speaker]
        : [];
    const castIds = sortCastOrder(rawCast);

    castContainer.innerHTML = '';
    const count = castIds.length;
    castIds.forEach((charId, idx) => {
      const slot = document.createElement('div');
      const isSpeaker = charId === entry.speaker;
      const emotion = isSpeaker ? entry.emotion || 'normal' : 'normal';
      const pose = isSpeaker ? entry.pose || 'stand' : 'stand';

      slot.className = 'story-portrait-slot';
      if (count === 1) {
        slot.classList.add('pos-center');
      } else {
        // Distribute cleanly left-to-right across the stage (supports 2..6 characters)
        const spanPct = count <= 2 ? 46 : count <= 3 ? 64 : 84;
        const leftPct = 50 - spanPct / 2 + (spanPct * idx) / Math.max(1, count - 1);
        slot.style.left = `${leftPct}%`;
        slot.classList.add('pos-flex');
        if (count >= 4) slot.classList.add('pos-group');
      }

      slot.classList.add(isSpeaker ? 'is-speaking' : 'is-listening');
      if (isSpeaker && emotion === 'shocked') slot.classList.add('anim-pop');
      if (isSpeaker && emotion === 'angry') slot.classList.add('anim-shake');

      slot.innerHTML = renderCharacterPortraitHtml(
        charId,
        emotion,
        pose,
        isSpeaker
      );
      castContainer.appendChild(slot);
    });
  }

  function appendLog(scene, entry) {
    const char = CHARACTERS[entry.speaker] || CHARACTERS.narration;
    logEntries.push({
      sceneTitle: scene.title,
      speakerId: entry.speaker,
      speakerName: entry.speakerDisplay || char.name,
      emotion: entry.emotion || 'normal',
      color: char.color,
      text: entry.text,
    });
  }

  function triggerMagicFx(sfx) {
    magicFxEl.innerHTML = '';
    const urls = MAGIC_EFFECT_ASSETS[sfx];
    if (!urls || urls.length === 0) return;
    urls.forEach((url, idx) => {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      img.className = 'story-magic-fx__img';
      if (urls.length > 1) {
        const angle = (idx / urls.length) * Math.PI * 2 - Math.PI / 2;
        img.style.setProperty('--fx-x', `${Math.cos(angle) * 150}px`);
        img.style.setProperty('--fx-y', `${Math.sin(angle) * 90}px`);
      }
      magicFxEl.appendChild(img);
    });
  }

  function renderCurrentLine() {
    clearTimers();
    const scene = STORY_SCENES[currentSceneIdx];
    const entry = scene.lines[currentLineIdx];
    if (!entry) {
      finishScene();
      return;
    }

    const char = CHARACTERS[entry.speaker] || CHARACTERS.narration;
    const displayName = entry.speakerDisplay || char.name;

    topChapterEl.textContent = scene.part;
    topSceneEl.textContent = scene.title;
    topLocationEl.textContent = scene.location;
    progressEl.textContent = `${currentLineIdx + 1} / ${scene.lines.length}`;

    speakerBadgeEl.style.background = char.bg;
    speakerNameEl.textContent = displayName;
    speakerAliasEl.textContent = char.voice?.label
      ? `${char.alias} · 🎙 ${char.voice.label}`
      : char.alias;

    // Expression-matched square portrait inside dialogue box
    const exprUrl = getDialogueExpressionUrl(entry.speaker, entry.emotion || 'normal');
    if (exprUrl && speakerPortraitWrap && speakerPortraitImg) {
      speakerPortraitImg.src = exprUrl;
      speakerPortraitImg.alt = displayName;
      speakerPortraitWrap.hidden = false;
    } else if (speakerPortraitWrap) {
      speakerPortraitWrap.hidden = true;
    }

    // Story Scene CG Illustration
    if (entry.cg && cgLayerEl && cgImgEl) {
      cgImgEl.src = entry.cg;
      cgLayerEl.hidden = false;
      castContainer.style.opacity = '0';
    } else {
      if (cgLayerEl) cgLayerEl.hidden = true;
      castContainer.style.opacity = '1';
      renderCast(entry);
    }

    // Relic / Key Item Popup
    if (entry.item && STORY_ITEMS[entry.item] && itemPopupEl) {
      const it = STORY_ITEMS[entry.item];
      itemImgEl.src = it.src;
      itemNameEl.textContent = it.name;
      itemDescEl.textContent = it.desc;
      itemPopupEl.hidden = false;
    } else if (itemPopupEl) {
      itemPopupEl.hidden = true;
    }

    triggerTransitionFx(entry.transition, scene);
    triggerMagicFx(entry.sfx);
    if (entry.sfx) {
      audio.playSfx(entry.sfx);
    }

    appendLog(scene, entry);

    fullLineText = entry.text;
    dialogueTextEl.textContent = '';
    nextArrowEl.hidden = true;
    isTyping = true;

    let charIdx = 0;
    typingTimer = window.setInterval(() => {
      charIdx += 1;
      dialogueTextEl.textContent = fullLineText.slice(0, charIdx);
      if (charIdx >= fullLineText.length) {
        window.clearInterval(typingTimer);
        typingTimer = 0;
        isTyping = false;
        nextArrowEl.hidden = false;
      }
    }, 24);

    // Character-specific voice playback + auto-advance on finish
    audio.speakLine(
      entry.speaker,
      fullLineText,
      () => {
        if (!isOpen || !autoPlay) return;
        if (
          logModal.hidden === false ||
          chaptersModal.hidden === false ||
          completeModal.hidden === false
        ) {
          return;
        }
        if (isTyping) {
          completeTyping();
        }
        autoAdvanceTimer = window.setTimeout(() => {
          if (isOpen && autoPlay) advanceLine();
        }, 420);
      },
      entry.emotion || 'normal'
    );
  }

  function completeTyping() {
    if (!isTyping) return;
    if (typingTimer) {
      window.clearInterval(typingTimer);
      typingTimer = 0;
    }
    dialogueTextEl.textContent = fullLineText;
    isTyping = false;
    nextArrowEl.hidden = false;
  }

  function advanceLine() {
    clearTimers();
    audio.cancelSpeech();

    const scene = STORY_SCENES[currentSceneIdx];
    const currentEntry = scene.lines[currentLineIdx];
    if (currentEntry && currentEntry.battle && !currentEntry._battleCleared) {
      currentEntry._battleCleared = true;
      audio.playBgm('battle');
      battle.start(currentEntry.battle, (bonusCoins) => {
        if (typeof onRewardCoins === 'function' && bonusCoins > 0) {
          onRewardCoins(bonusCoins);
        }
        audio.playBgm(scene.bgmMood);
        if (currentLineIdx + 1 < scene.lines.length) {
          currentLineIdx += 1;
          renderCurrentLine();
        } else {
          finishScene();
        }
      });
      return;
    }

    if (currentLineIdx + 1 < scene.lines.length) {
      currentLineIdx += 1;
      renderCurrentLine();
    } else {
      finishScene();
    }
  }

  function finishScene() {
    clearTimers();
    audio.cancelSpeech();

    const scene = STORY_SCENES[currentSceneIdx];
    const firstClear = !completedSceneIds.has(scene.id);
    if (firstClear) {
      completedSceneIds.add(scene.id);
      saveCompletedScenes();
      if (typeof onRewardCoins === 'function' && scene.rewardCoins > 0) {
        onRewardCoins(scene.rewardCoins);
      }
    }

    completeTitleEl.textContent = `${scene.title} 완료!`;
    completeRewardEl.textContent = firstClear
      ? `보상 +${scene.rewardCoins} 코인 획득!`
      : '이미 완료한 장면입니다';

    const hasNext = currentSceneIdx + 1 < STORY_SCENES.length;
    completeNextBtn.hidden = !hasNext;
    completeModal.hidden = false;
  }

  function startScene(sceneIdx) {
    currentSceneIdx = Math.max(0, Math.min(STORY_SCENES.length - 1, sceneIdx));
    currentLineIdx = 0;
    STORY_SCENES[currentSceneIdx].lines.forEach((l) => {
      delete l._battleCleared;
    });
    completeModal.hidden = true;
    chaptersModal.hidden = true;
    logModal.hidden = true;

    const scene = STORY_SCENES[currentSceneIdx];
    const bgImg = SCENE_BG_IMAGES[scene.bgType];
    if (bgImg) {
      stageEl.style.background = `linear-gradient(180deg, rgba(2, 6, 23, 0.25), rgba(2, 6, 23, 0.45)), url("${bgImg}") center / cover no-repeat`;
    } else {
      stageEl.style.background =
        SCENE_BG_STYLES[scene.bgType] || SCENE_BG_STYLES.tower_exterior;
    }
    audio.playBgm(scene.bgmMood);
    renderCurrentLine();
  }

  function renderChaptersModal() {
    chaptersListEl.innerHTML = '';
    STORY_SCENES.forEach((sc, idx) => {
      const done = completedSceneIds.has(sc.id);
      const isCurrent = idx === currentSceneIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `story-chapter-item ${done ? 'done' : ''} ${
        isCurrent ? 'current' : ''
      }`;

      const left = document.createElement('div');
      left.className = 'story-chapter-item__left';
      left.innerHTML = `
        <span class="story-chapter-item__part">${sc.part}</span>
        <strong class="story-chapter-item__title">${sc.title}</strong>
        <span class="story-chapter-item__loc">${sc.location}</span>
      `;

      const right = document.createElement('span');
      right.className = 'story-chapter-item__badge';
      right.textContent = done ? '✓ 완료' : `+${sc.rewardCoins} 코인`;

      btn.append(left, right);
      btn.addEventListener('click', () => startScene(idx));
      chaptersListEl.appendChild(btn);
    });
  }

  function renderLogModal() {
    logListEl.innerHTML = '';
    if (logEntries.length === 0) {
      logListEl.innerHTML =
        '<p class="story-log-empty">아직 재생된 대사가 없습니다.</p>';
      return;
    }
    logEntries.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'story-log-row';
      row.innerHTML = `
        <div class="story-log-row__head">
          <span class="story-log-row__speaker" style="color:${item.color}">${item.speakerName}</span>
          <button type="button" class="story-log-row__replay" title="다시 듣기">🔊</button>
        </div>
        <p class="story-log-row__text">${item.text}</p>
      `;
      row
        .querySelector('.story-log-row__replay')
        .addEventListener('click', () => {
          audio.speakLine(item.speakerId, item.text, null, item.emotion || 'normal');
        });
      logListEl.appendChild(row);
    });
    logListEl.scrollTop = logListEl.scrollHeight;
  }

  function open(sceneIdx = null) {
    if (isOpen) return;
    isOpen = true;
    overlay.hidden = false;
    syncButtons();

    let targetIdx = sceneIdx;
    if (targetIdx === null) {
      const firstUnfinished = STORY_SCENES.findIndex(
        (s) => !completedSceneIds.has(s.id)
      );
      targetIdx = firstUnfinished >= 0 ? firstUnfinished : 0;
    }
    startScene(targetIdx);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    clearTimers();
    battle.stop();
    audio.stopAll();
    logModal.hidden = true;
    chaptersModal.hidden = true;
    completeModal.hidden = true;
    overlay.hidden = true;
    if (typeof onClose === 'function') onClose();
  }

  // Event Listeners
  dialogueBoxEl.addEventListener('click', () => {
    if (!isOpen) return;
    if (isTyping) {
      completeTyping();
    } else {
      advanceLine();
    }
  });

  stageEl.addEventListener('click', () => {
    if (!isOpen) return;
    if (isTyping) {
      completeTyping();
    } else {
      advanceLine();
    }
  });

  btnAuto.addEventListener('click', (e) => {
    e.stopPropagation();
    autoPlay = !autoPlay;
    syncButtons();
    if (autoPlay && !isTyping) {
      advanceLine();
    }
  });

  btnVoice.addEventListener('click', (e) => {
    e.stopPropagation();
    voiceOn = !voiceOn;
    audio.setVoiceEnabled(voiceOn);
    syncButtons();
  });

  btnBgm.addEventListener('click', (e) => {
    e.stopPropagation();
    bgmOn = !bgmOn;
    audio.setBgmEnabled(bgmOn);
    syncButtons();
  });

  btnLog.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLogModal();
    logModal.hidden = false;
  });
  logCloseBtn.addEventListener('click', () => {
    logModal.hidden = true;
  });

  btnChapters.addEventListener('click', (e) => {
    e.stopPropagation();
    renderChaptersModal();
    chaptersModal.hidden = false;
  });
  chaptersCloseBtn.addEventListener('click', () => {
    chaptersModal.hidden = true;
  });

  btnSkip.addEventListener('click', (e) => {
    e.stopPropagation();
    finishScene();
  });

  btnExit.addEventListener('click', (e) => {
    e.stopPropagation();
    close();
  });

  completeNextBtn.addEventListener('click', () => {
    startScene(currentSceneIdx + 1);
  });

  completeIslandBtn.addEventListener('click', close);

  return {
    open,
    close,
    isOpen: () => isOpen,
    getCompletedCount: () => completedSceneIds.size,
    getTotalScenes: () => STORY_SCENES.length,
  };
}
