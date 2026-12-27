/* ==========================================================================
   PEDRO & JÚLIA — RETROSPECTIVA 2026
   JavaScript Puro (ES6+, zero dependências externas)
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     CONFIGURAÇÃO DAS DATAS (Fácil de editar!)
     Observação: no JavaScript, os meses começam em 0 (0 = Jan, 2 = Mar).
     ======================================================================== */
  const DATES = {
    // 18/12/2025 — Encontro Zero
    encontroZeroStart: new Date(2025, 11, 18, 0, 0, 0),
    // 18/01/2026 — Primeiro Encontro e Primeiro Beijo
    firstKissStart: new Date(2026, 0, 18, 0, 0, 0),
    // 08/03/2026 — Início do Namoro
    datingStart: new Date(2026, 2, 8, 0, 0, 0),
    // 08/03/2027 — 1 Ano de Namoro
    oneYearTarget: new Date(2027, 2, 8, 0, 0, 0),
    // 08/01/2027 — Reencontro depois das festas
    reunionTarget: new Date(2027, 0, 8, 0, 0, 0),
  };

  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. CONTADORES EM TEMPO REAL (ATUALIZAÇÃO A CADA SEGUNDO)
     ======================================================================== */
  function splitDuration(ms) {
    const safeMs = Math.max(0, ms);
    const totalSeconds = Math.floor(safeMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds };
  }

  function renderTimer(containerId, ms) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const { days, hours, minutes, seconds } = splitDuration(ms);
    const pad = (n) => String(n).padStart(2, '0');

    const map = {
      days: String(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
    };

    Object.entries(map).forEach(([unit, value]) => {
      const node = el.querySelector(`[data-unit="${unit}"]`);
      if (node && node.textContent !== value) {
        node.textContent = value;
      }
    });
  }

  function updateAllCounters() {
    const now = new Date();

    // 1. Tempo de Namoro (progressivo desde 08/03/2026)
    const datingElapsed = Math.max(0, now - DATES.datingStart);
    renderTimer('timer-namoro', datingElapsed);

    // 2. Contagem Regressiva para 1 Ano (08/03/2027) + barra de progresso %
    const oneYearRemaining = Math.max(0, DATES.oneYearTarget - now);
    renderTimer('timer-um-ano', oneYearRemaining);

    const totalFirstYearMs = DATES.oneYearTarget - DATES.datingStart;
    const rawPct = totalFirstYearMs > 0 ? ((now - DATES.datingStart) / totalFirstYearMs) * 100 : 0;
    const clampedPct = Math.min(100, Math.max(0, rawPct));

    const pctLabel = document.getElementById('yearProgressPercent');
    const pctBar = document.getElementById('yearProgressBar');
    if (pctLabel) {
      pctLabel.textContent =
        clampedPct >= 100
          ? '100% — Feliz 1 ano!'
          : `${clampedPct.toFixed(1).replace('.', ',')}%`;
    }
    if (pctBar) {
      pctBar.style.width = `${clampedPct.toFixed(2)}%`;
    }

    // 3. Desde o Encontro Zero (progressivo desde 18/12/2025)
    const encontroZeroElapsed = Math.max(0, now - DATES.encontroZeroStart);
    renderTimer('timer-encontro-zero', encontroZeroElapsed);

    // 4. Desde o Primeiro Encontro e Primeiro Beijo (progressivo desde 18/01/2026)
    const firstKissElapsed = Math.max(0, now - DATES.firstKissStart);
    renderTimer('timer-primeiro-beijo', firstKissElapsed);

    // 5. Saudade de Fim de Ano / Reencontro (regressivo para 08/01/2027)
    const reunionRemaining = DATES.reunionTarget - now;
    renderTimer('timer-reencontro', Math.max(0, reunionRemaining));

    const reunionNote = document.getElementById('reencontroNote');
    if (reunionNote && reunionRemaining <= 0) {
      reunionNote.textContent = '"A saudade venceu — finalmente juntos de novo!"';
    }
  }

  updateAllCounters();
  setInterval(updateAllCounters, 1000);

  /* ========================================================================
     2. PLAYER DE TRILHA SONORA ("DRACULA" — TAME IMPALA)
     ======================================================================== */
  const musicPlayer = document.getElementById('musicPlayer');
  const bgAudio = document.getElementById('bgAudio');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const audioSeek = document.getElementById('audioSeek');
  const currentTimeEl = document.getElementById('currentTime');
  const durationTimeEl = document.getElementById('durationTime');
  const playerStatusEl = document.getElementById('playerStatus');

  let audioMissing = false;

  function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function setPlayerStatus(message) {
    if (!playerStatusEl) return;
    if (message) {
      playerStatusEl.textContent = message;
      playerStatusEl.hidden = false;
    } else {
      playerStatusEl.textContent = '';
      playerStatusEl.hidden = true;
    }
  }

  function updateSeekVisual(percent) {
    if (!audioSeek) return;
    const clamped = Math.min(100, Math.max(0, percent));
    audioSeek.value = String(clamped);
    audioSeek.style.setProperty('--seek-progress', `${clamped}%`);
  }

  function syncPlayState(isPlaying) {
    if (!musicPlayer || !playPauseBtn) return;
    musicPlayer.classList.toggle('is-playing', isPlaying);
    playPauseBtn.setAttribute(
      'aria-label',
      isPlaying ? 'Pausar Dracula de Tame Impala' : 'Tocar Dracula de Tame Impala'
    );
    const playlistBtn = document.getElementById('playlistDraculaBtn');
    if (playlistBtn) {
      playlistBtn.textContent = isPlaying ? 'Pausar' : 'Tocar';
    }
  }

  async function tryPlayAudio(showMissingHint = true) {
    if (!bgAudio) return false;
    try {
      await bgAudio.play();
      audioMissing = false;
      setPlayerStatus('');
      syncPlayState(true);
      return true;
    } catch {
      syncPlayState(false);
      if (showMissingHint) {
        setPlayerStatus('Adicione assets/audio/dracula.mp3 ou ouça pelo botão do Spotify.');
      }
      return false;
    }
  }

  if (bgAudio && playPauseBtn) {
    bgAudio.addEventListener('error', () => {
      audioMissing = true;
      syncPlayState(false);
    });

    bgAudio.addEventListener('loadedmetadata', () => {
      audioMissing = false;
      setPlayerStatus('');
      if (durationTimeEl) {
        durationTimeEl.textContent = formatAudioTime(bgAudio.duration);
      }
    });

    bgAudio.addEventListener('timeupdate', () => {
      if (currentTimeEl) {
        currentTimeEl.textContent = formatAudioTime(bgAudio.currentTime);
      }
      if (bgAudio.duration > 0) {
        updateSeekVisual((bgAudio.currentTime / bgAudio.duration) * 100);
      }
    });

    bgAudio.addEventListener('pause', () => syncPlayState(false));
    bgAudio.addEventListener('play', () => syncPlayState(true));

    playPauseBtn.addEventListener('click', () => {
      if (!bgAudio.paused) {
        bgAudio.pause();
        return;
      }
      if (audioMissing) {
        setPlayerStatus('Arquivo dracula.mp3 não encontrado — use o botão "Abrir no Spotify".');
        return;
      }
      tryPlayAudio(true);
    });

    if (audioSeek) {
      audioSeek.addEventListener('input', () => {
        const pct = Number(audioSeek.value);
        updateSeekVisual(pct);
        if (bgAudio.duration > 0) {
          bgAudio.currentTime = (pct / 100) * bgAudio.duration;
        }
      });
    }
  }

  /* ========================================================================
     0. TELA DE ABERTURA ("PRESENTE" COM FONE DE OUVIDO)
     ======================================================================== */
  const giftIntro = document.getElementById('giftIntro');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const openGiftSilentBtn = document.getElementById('openGiftSilentBtn');

  function dismissGiftIntro(playMusic) {
    if (!giftIntro || giftIntro.hidden) return;
    if (playMusic && bgAudio && bgAudio.paused) {
      tryPlayAudio(false);
    }
    giftIntro.classList.add('is-closing');
    triggerHeartBurst(window.innerWidth / 2, window.innerHeight / 2, 46);
    setTimeout(() => {
      giftIntro.hidden = true;
      document.body.style.overflow = '';
    }, 620);
  }

  if (giftIntro) {
    document.body.style.overflow = 'hidden';
  }
  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', () => dismissGiftIntro(true));
  }
  if (openGiftSilentBtn) {
    openGiftSilentBtn.addEventListener('click', () => dismissGiftIntro(false));
  }

  /* ========================================================================
     3. BOTÃO "COMEÇAR NOSSA HISTÓRIA"
     ======================================================================== */
  const startStoryBtn = document.getElementById('startStoryBtn');
  const startWithMusicCheckbox = document.getElementById('startWithMusic');

  if (startStoryBtn) {
    startStoryBtn.addEventListener('click', () => {
      const target = document.getElementById('contadores');
      if (target) {
        target.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
      }
      if (startWithMusicCheckbox && startWithMusicCheckbox.checked && bgAudio && bgAudio.paused) {
        tryPlayAudio(false);
      }
    });
  }

  /* ========================================================================
     4. FALLBACK ELEGANTE PARA FOTOS AINDA NÃO ADICIONADAS
     ======================================================================== */
  function buildFallbackElement(dateText, titleText, fileText) {
    const wrap = document.createElement('div');
    wrap.className = 'photo-fallback';
    wrap.innerHTML = `
      <span class="fallback-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"></path>
          <circle cx="12" cy="13" r="3"></circle>
        </svg>
      </span>
      <span class="fallback-date"></span>
      <strong class="fallback-title"></strong>
      <code class="fallback-file"></code>
    `;
    wrap.querySelector('.fallback-date').textContent = dateText || 'MEMÓRIA 2026';
    wrap.querySelector('.fallback-title').textContent = titleText || 'Pedro & Júlia';
    wrap.querySelector('.fallback-file').textContent = fileText || 'assets/fotos/';
    return wrap;
  }

  function applyPhotoFallback(surface) {
    if (!surface || surface.classList.contains('is-fallback')) return;
    surface.classList.add('is-fallback');
    const fallbackNode = buildFallbackElement(
      surface.dataset.fallbackDate,
      surface.dataset.fallbackTitle,
      surface.dataset.fallbackFile
    );
    surface.appendChild(fallbackNode);
  }

  document.querySelectorAll('.photo-surface').forEach((surface) => {
    const img = surface.querySelector('img');
    if (!img) return;

    img.addEventListener('error', () => applyPhotoFallback(surface));

    // Caso a imagem já tenha falhado antes do JS executar
    if (img.complete && img.naturalWidth === 0) {
      applyPhotoFallback(surface);
    }
  });

  /* ========================================================================
     5. LIGHTBOX INTERATIVO PARA FOTOS E VÍDEOS
     ======================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxVideo = document.getElementById('lightboxVideo');
  const lightboxDate = document.getElementById('lightboxDate');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxText = document.getElementById('lightboxText');

  const photoTriggers = Array.from(document.querySelectorAll('.photo-trigger'));
  const defaultSlides = photoTriggers.map((trigger) => {
    const polaroidFrame = trigger.closest('.polaroid-frame');
    const surface = (polaroidFrame || trigger).querySelector('.photo-surface');
    return {
      type: trigger.dataset.lightboxType || 'image',
      src: trigger.dataset.lightboxSrc || '',
      poster: trigger.dataset.lightboxPoster || '',
      date: trigger.dataset.lightboxDate || '',
      title: trigger.dataset.lightboxTitle || '',
      caption: trigger.dataset.lightboxCaption || '',
      surface,
    };
  });

  let activeSlides = defaultSlides;
  let activePhotoIndex = -1;
  let lastFocusedTrigger = null;
  let touchStartX = 0;

  function stopLightboxVideo() {
    if (!lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.load();
    lightboxVideo.hidden = true;
  }

  function renderLightboxSlide(index) {
    if (!activeSlides.length) return;
    activePhotoIndex = (index + activeSlides.length) % activeSlides.length;
    const slide = activeSlides[activePhotoIndex];

    lightboxDate.textContent = slide.date || '';
    lightboxTitle.textContent = slide.title || '';
    lightboxText.textContent = slide.caption || '';

    const oldFallback = lightboxMedia.querySelector('.photo-fallback');
    if (oldFallback) oldFallback.remove();
    stopLightboxVideo();

    if (slide.type === 'video' && lightboxVideo) {
      lightboxImg.hidden = true;
      lightboxVideo.hidden = false;
      if (slide.poster) lightboxVideo.poster = slide.poster;
      lightboxVideo.src = slide.src;
      // Pausa música de fundo quando o vídeo começar a tocar
      lightboxVideo.onplay = () => {
        if (bgAudio && !bgAudio.paused) bgAudio.pause();
      };
      return;
    }

    const isMissing = slide.surface && slide.surface.classList.contains('is-fallback');
    if (isMissing) {
      lightboxImg.hidden = true;
      const fallbackCard = buildFallbackElement(slide.date, slide.title, slide.src);
      fallbackCard.style.minHeight = '320px';
      lightboxMedia.appendChild(fallbackCard);
    } else {
      lightboxImg.hidden = false;
      lightboxImg.src = slide.src;
      lightboxImg.alt = slide.title || '';
      lightboxImg.onerror = () => {
        lightboxImg.hidden = true;
        if (!lightboxMedia.querySelector('.photo-fallback')) {
          const fallbackCard = buildFallbackElement(slide.date, slide.title, slide.src);
          fallbackCard.style.minHeight = '320px';
          lightboxMedia.appendChild(fallbackCard);
        }
      };
    }
  }

  function openLightbox(index, triggerEl, customSlides = null) {
    if (!lightbox) return;
    activeSlides = Array.isArray(customSlides) && customSlides.length ? customSlides : defaultSlides;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    stopLightboxVideo();
    lightbox.hidden = true;
    // Só libera scroll do body se o modal de packs não estiver aberto por baixo
    const packModalEl = document.getElementById('packModal');
    if (!packModalEl || packModalEl.hidden) {
      document.body.style.overflow = '';
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  photoTriggers.forEach((trigger, index) => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(index, trigger);
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        openLightbox(index, trigger);
      }
    });
  });

  /* ========================================================================
     5.5. POLAROIDS 3D INTERATIVOS (CLICAR PARA VIRAR E VER A ILUSTRAÇÃO)
     ======================================================================== */
  document.querySelectorAll('.polaroid-card:not(.polaroid-video-card)').forEach((card) => {
    function togglePolaroid() {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    }

    card.addEventListener('click', togglePolaroid);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        togglePolaroid();
      }
    });
  });

  /* ========================================================================
     5.6. PACKS / BUNDLES EXPLOSIVOS DE POLAROIDS
     ======================================================================== */
  const PACKS_DATA = {
    'pedido-namoro': {
      eyebrow: '08/03/2026 • Álbum Completo',
      title: 'Dia do Pedido de Namoro',
      subtitle: 'Toque em qualquer Polaroid para ampliar e navegar por todas as fotos do nosso Sim.',
      items: [
        { type: 'image', src: 'assets/galeria/pedido-namoro/08.jpg', label: 'O nosso Sim 💐', caption: 'Rosas lilás, alianças no dedo e o sorriso mais feliz do mundo.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/08-art.jpg', label: 'O nosso Sim (Ilustrada ✨)', caption: 'A foto das rosas lilás e das alianças redesenhada no nosso estilo especial.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/06.jpg', label: 'Rosas lilás 💜', caption: 'O buquê especial na sua cor favorita.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/07.jpg', label: 'Nossas alianças 💍', caption: 'O primeiro registro das alianças juntinhas.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/05.jpg', label: 'Beijo na roda-gigante 🎡', caption: 'Noite mágica debaixo das luzes do parque.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/04.jpg', label: 'No parque ✨', caption: 'Sorriso largo antes de girar o mundo juntos.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/03.jpg', label: 'Café especial 🥞', caption: 'Panquecas, mel, café e o buquê enfeitando a mesa.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/02.jpg', label: 'Quebra-cabeça 🧩', caption: 'Dupla concentrada encaixando cada peça no chão.' },
        { type: 'image', src: 'assets/galeria/pedido-namoro/01.jpg', label: '500 peças prontas! ✨', caption: 'Quebra-cabeça da Sala de Poções montado juntinhos.' },
      ],
    },
    eleicoes: {
      eyebrow: '25/10/2026 • Mini-Álbum',
      title: 'Eleições 2026',
      subtitle: 'Nossos 3 registros acompanhando as eleições juntinhos.',
      items: [
        { type: 'image', src: 'assets/galeria/eleicoes/01.jpg', label: 'Noite de debate 📺', caption: 'Acompanhando juntos as eleições de 2026.' },
        { type: 'image', src: 'assets/galeria/eleicoes/02.jpg', label: 'Verde e amarelo 🇧🇷', caption: 'Prontos no carro para votar juntinhos.' },
        { type: 'image', src: 'assets/galeria/eleicoes/03.jpg', label: 'Beijinho no rosto 💚', caption: 'Mesmo em dia de eleição, o clima é de carinho.' },
      ],
    },
    'encontro-zero-2': {
      eyebrow: '18/12/2026 • 1 Ano do Encontro Zero',
      title: 'Encontro Zero 2',
      subtitle: 'Um ano depois da primeira noite, comemorando o nosso Natal de 2026.',
      items: [
        { type: 'image', src: 'assets/galeria/encontro-zero-2/01.jpg', label: 'Árvore de Natal 🎄', caption: '18/12/2026 — exatamente 1 ano depois do Encontro Zero.' },
        { type: 'image', src: 'assets/galeria/encontro-zero-2/03.jpg', label: '1 ano depois 💛', caption: 'Celebrando 1 ano do dia em que tudo começou.' },
        { type: 'image', src: 'assets/galeria/encontro-zero-2/02.jpg', label: 'Croissant & milkshake 🥐', caption: 'Mãos dadas repetindo o gostinho do começo.' },
        { type: 'image', src: 'assets/galeria/encontro-zero-2/04.jpg', label: 'A volta da rena! 🦌', caption: 'De volta ao mesmo cenário iluminado do Encontro Zero.' },
        { type: 'image', src: 'assets/galeria/encontro-zero-2/05.jpg', label: 'A volta da rena! 🦌', caption: 'Mesma rena iluminada, agora muito mais apaixonados.' },
        { type: 'image', src: 'assets/galeria/encontro-zero-2/06.jpg', label: 'Luzes de Natal 🌟', caption: 'Fechando 2026 com sorriso largo e coração cheio.' },
      ],
    },
    'pack-casal-feliz': {
      eyebrow: 'Pack de Polaroids • 14 fotos',
      title: 'Fotos Nossas',
      subtitle: 'Sorrisos, abraços e momentos leves que definem o nosso 2026.',
      items: [
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/01.jpg', label: 'Pôr do sol juntos 🌅', caption: 'Colagem dupla com o céu azul e o seu sorriso.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/02.jpg', label: 'P + J no quadro 💜', caption: 'Luz lilás e coração desenhado no quadro branco.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/03.jpg', label: 'Abraço no elevador 🫂', caption: 'Aquele abraço apertado no espelho do elevador.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/04.jpg', label: 'Bem pertinho ✨', caption: 'Olhar de perto e carinho sem pressa.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/05.jpg', label: 'Passeio de carro 🚗', caption: 'Sol no rosto e a melhor companhia no banco do lado.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/06.jpg', label: 'Tarde de sol ☀️', caption: 'Sorriso leve debaixo do sol.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/07.jpg', label: 'Piscina & paz 💙', caption: 'Dia tranquilo descansando juntos.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/08.jpg', label: 'Visita Coca-Cola 🥤', caption: 'Registro clássico juntos no passeio.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/09.jpg', label: 'Rolê de patinete 🛴', caption: 'Aventura de patinete pela cidade.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/10.jpg', label: 'Silly faces 😜', caption: 'Momentinho leve, divertido e cheio de carinho.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/11.jpg', label: 'Beijo no elevador 💋', caption: 'Mais um registro fofo no espelho.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/12.jpg', label: 'Cheirinho bom 🥰', caption: 'Aquele chamego que desmonta qualquer dia difícil.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/13.jpg', label: 'Beijo na praia 🌊', caption: 'Mar, brisa e beijo debaixo do sol.' },
        { type: 'image', src: 'assets/galeria/pack-casal-feliz/14.jpg', label: 'Dia de praia 🏖️', caption: 'Pé na areia e céu azul lado a lado.' },
      ],
    },
    'pack-comidinhas': {
      eyebrow: 'Pack de Polaroids • 10 fotos',
      title: 'Pack Comidinhas',
      subtitle: 'Nossas aventuras gastronômicas e docinhos favoritos de 2026.',
      items: [
        { type: 'image', src: 'assets/galeria/pack-comidinhas/01.jpg', label: 'Doces & mãos dadas 🍰', caption: 'Bolo de chocolate, banoffee e nossas mãos juntas na mesa.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/02.jpg', label: 'Café, bolo & seu salgadinho favorito ☕', caption: 'Lanche reforçado do jeitinho que a gente gosta.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/03.jpg', label: 'Drinks da noite 🍹', caption: 'Brindando mais uma noite especial juntos.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/04.jpg', label: 'Date de fondue 🍓', caption: 'Frutinhas, fondue, vinho e borboleta na taça.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/05.jpg', label: 'Panqueca coração 🥞', caption: 'Café da manhã com panqueca em formato de coração.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/06.jpg', label: 'Sushi + GoT 🍣', caption: 'O ritual oficial de sexta: sushi assistindo Game of Thrones!' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/07.jpg', label: 'Tábua & vinho 🍷', caption: 'Noite gourmet caprichada a dois.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/08.jpg', label: 'Bolo & café ☕', caption: 'Pausa doce no meio do dia.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/09.jpg', label: 'Date Kopenhagen 🤍', caption: 'A melhor parte do café é segurar a sua mão.' },
        { type: 'image', src: 'assets/galeria/pack-comidinhas/10.jpg', label: 'Macarrão do Pedro 🍝', caption: 'O prato favorito dela, servido com flores na mesa.' },
      ],
    },
    'pack-igreja': {
      eyebrow: 'Pack de Polaroids • 5 fotos + 1 vídeo',
      title: 'Pack Idas à Igreja',
      subtitle: 'Nossos domingos especiais caminhando na fé lado a lado.',
      items: [
        { type: 'image', src: 'assets/galeria/pack-igreja/01.jpg', label: 'Missa de domingo ⛪', caption: 'Sorriso em paz caminhando juntos na fé.' },
        { type: 'image', src: 'assets/galeria/pack-igreja/02.jpg', label: 'Mãos no terço 📿', caption: 'Fé, oração e nossas mãos unidas.' },
        { type: 'image', src: 'assets/galeria/pack-igreja/03.jpg', label: 'Domingo juntos ✨', caption: 'Mais um domingo abençoado lado a lado.' },
        { type: 'video', src: 'assets/galeria/pack-igreja/04.mp4', poster: 'assets/galeria/pack-igreja/04-poster.jpg', label: 'Nossas medalhinhas ▶', caption: 'Crucifixo e Nossa Senhora Aparecida — nossa fé em vídeo.' },
        { type: 'image', src: 'assets/galeria/pack-igreja/05.jpg', label: 'De branco na missa 🤍', caption: 'Combinando até na paz do domingo.' },
        { type: 'image', src: 'assets/galeria/pack-igreja/06.jpg', label: 'Juntos na fé 🙏', caption: 'Caminhando juntos rumo à nossa Crisma em 2027.' },
      ],
    },
    'pack-estudos': {
      eyebrow: 'Pack de Polaroids • 3 fotos',
      title: 'Pack Estudos',
      subtitle: 'Parceria firme entre cafés, apostilas, cálculos e risadas.',
      items: [
        { type: 'image', src: 'assets/galeria/pack-estudos/01.jpg', label: 'Mesa de batalha 💻', caption: 'Notebook, tablet, calculadora e língua pra fora.' },
        { type: 'image', src: 'assets/galeria/pack-estudos/02.jpg', label: 'Study and chill 💜', caption: 'Beijinho pra câmera enquanto o Pedro revisa a matéria.' },
        { type: 'image', src: 'assets/galeria/pack-estudos/03.jpg', label: 'Na lousa 📐', caption: 'Resolvendo equações gigantes no quadro branco.' },
      ],
    },
  };

  const packModal = document.getElementById('packModal');
  const packModalBackdrop = document.getElementById('packModalBackdrop');
  const packModalClose = document.getElementById('packModalClose');
  const packModalEyebrow = document.getElementById('packModalEyebrow');
  const packModalTitle = document.getElementById('packModalTitle');
  const packModalSubtitle = document.getElementById('packModalSubtitle');
  const packBurstGrid = document.getElementById('packBurstGrid');
  let lastPackTrigger = null;

  function openPack(packId, triggerEl) {
    const pack = PACKS_DATA[packId];
    if (!pack || !packModal || !packBurstGrid) return;

    lastPackTrigger = triggerEl || document.activeElement;
    if (packModalEyebrow) packModalEyebrow.textContent = pack.eyebrow;
    if (packModalTitle) packModalTitle.textContent = pack.title;
    if (packModalSubtitle) packModalSubtitle.textContent = pack.subtitle;

    packBurstGrid.innerHTML = '';

    const packSlides = pack.items.map((item, idx) => ({
      type: item.type,
      src: item.src,
      poster: item.poster || '',
      date: `${pack.title} • ${idx + 1}/${pack.items.length}`,
      title: item.label,
      caption: item.caption,
      surface: null,
    }));

    const cols = window.innerWidth >= 900 ? 4 : window.innerWidth >= 720 ? 3 : 2;
    const midCol = (cols - 1) / 2;

    pack.items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-polaroid-item';
      btn.setAttribute('aria-label', `Abrir ${item.label}`);

      // Vetores de explosão saindo do centro do maço para a posição final no grid
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const offsetX = Math.round((midCol - col) * 95);
      const offsetY = Math.round((1 - Math.min(row, 2)) * 80 + 45);
      const restRot = ((idx % 2 === 0 ? -1 : 1) * (1.2 + (idx % 3) * 0.7)).toFixed(1);
      const startRot = ((idx % 2 === 0 ? -1 : 1) * (14 + (idx % 4) * 5)).toFixed(1);
      const delayMs = Math.min(idx * 45, 540);

      btn.style.setProperty('--burst-x', `${offsetX}px`);
      btn.style.setProperty('--burst-y', `${offsetY}px`);
      btn.style.setProperty('--rest-rot', `${restRot}deg`);
      btn.style.setProperty('--burst-start-rot', `${startRot}deg`);
      btn.style.setProperty('--burst-delay', `${delayMs}ms`);

      const imgSrc = item.type === 'video' ? item.poster : item.src;
      const playBadgeHtml =
        item.type === 'video'
          ? '<span class="polaroid-play-badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 20 12 8 19 8 5"></polygon></svg></span>'
          : '';

      btn.innerHTML = `
        <span class="polaroid-frame">
          <img src="${imgSrc}" alt="${item.label}" loading="lazy" decoding="async" />
          ${playBadgeHtml}
        </span>
        <span class="polaroid-chin">
          <span class="polaroid-handwriting">${item.label}</span>
          <span class="polaroid-flip-cue">${item.type === 'video' ? 'Assistir ▶' : 'Ampliar ↗'}</span>
        </span>
      `;

      btn.addEventListener('click', () => {
        openLightbox(idx, btn, packSlides);
      });

      packBurstGrid.appendChild(btn);
    });

    packModal.hidden = false;
    packBurstGrid.scrollTop = 0;
    document.body.style.overflow = 'hidden';

    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    }

    if (packModalClose) packModalClose.focus();
  }

  function closePack() {
    if (!packModal || packModal.hidden) return;
    packModal.hidden = true;
    document.body.style.overflow = '';
    if (lastPackTrigger && typeof lastPackTrigger.focus === 'function') {
      lastPackTrigger.focus();
    }
  }

  document.querySelectorAll('.polaroid-bundle[data-pack-id]').forEach((bundleBtn) => {
    bundleBtn.addEventListener('click', () => {
      openPack(bundleBtn.dataset.packId, bundleBtn);
    });
  });

  if (packModalClose) packModalClose.addEventListener('click', closePack);
  if (packModalBackdrop) packModalBackdrop.addEventListener('click', closePack);

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => renderLightboxSlide(activePhotoIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => renderLightboxSlide(activePhotoIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightboxSlide(activePhotoIndex - 1);
      if (e.key === 'ArrowRight') renderLightboxSlide(activePhotoIndex + 1);
      return;
    }
    if (packModal && !packModal.hidden && e.key === 'Escape') {
      closePack();
    }
  });

  if (lightbox) {
    lightbox.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diff) > 48) {
          renderLightboxSlide(diff > 0 ? activePhotoIndex - 1 : activePhotoIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     6. MURAL DE PIADAS INTERNAS (FLIP INTERATIVO)
     ======================================================================== */
  document.querySelectorAll('.joke-card').forEach((card) => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });
  });

  /* ========================================================================
     7. CARTA FINAL (ENVELOPE INTERATIVO)
     ======================================================================== */
  const envelopeCover = document.getElementById('envelopeCover');
  const letterPaper = document.getElementById('letterPaper');
  const openLetterBtn = document.getElementById('openLetterBtn');
  const closeLetterBtn = document.getElementById('closeLetterBtn');

  if (openLetterBtn && envelopeCover && letterPaper) {
    openLetterBtn.addEventListener('click', () => {
      envelopeCover.hidden = true;
      letterPaper.hidden = false;
      openLetterBtn.setAttribute('aria-expanded', 'true');
      const rect = letterPaper.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, Math.max(120, rect.top + 80), 22);
    });
  }

  if (closeLetterBtn && envelopeCover && letterPaper && openLetterBtn) {
    closeLetterBtn.addEventListener('click', () => {
      letterPaper.hidden = true;
      envelopeCover.hidden = false;
      openLetterBtn.setAttribute('aria-expanded', 'false');
      openLetterBtn.focus();
    });
  }

  /* ========================================================================
     8. BOTÃO "ENVIAR UM ABRAÇO" (EXPLOSÃO DE PARTÍCULAS LILÁS & ESMERALDA)
     ======================================================================== */
  const sendHugBtn = document.getElementById('sendHugBtn');
  const hugFeedback = document.getElementById('hugFeedback');
  const burstCanvas = document.getElementById('burstCanvas');
  const burstCtx = burstCanvas ? burstCanvas.getContext('2d') : null;

  const HUG_MESSAGES = [
    'Abraço enviado com carinho para a Júlia!',
    'Mais um abraço apertado guardado para 08/01!',
    'Corações lilás e esmeralda a caminho!',
    'Saudade reduzida em +2 pontos!',
    'Amor infinito entregue com sucesso!',
  ];

  let hugCount = 0;
  const burstParticles = [];
  let burstAnimating = false;

  function resizeBurstCanvas() {
    if (!burstCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    burstCanvas.width = window.innerWidth * dpr;
    burstCanvas.height = window.innerHeight * dpr;
    if (burstCtx) burstCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawHeart(ctx, x, y, size, rotation, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(s, -s * 0.65, s * 2, s * 0.45, 0, s * 1.75);
    ctx.bezierCurveTo(-s * 2, s * 0.45, -s, -s * 0.65, 0, s * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animateBurst() {
    if (!burstCtx || !burstCanvas) return;
    burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (p.kind === 'heart') {
        drawHeart(burstCtx, p.x, p.y, p.size, p.rotation, p.color, p.life);
      } else {
        burstCtx.save();
        burstCtx.globalAlpha = Math.max(0, p.life);
        burstCtx.fillStyle = p.color;
        burstCtx.shadowBlur = 10;
        burstCtx.shadowColor = p.color;
        burstCtx.beginPath();
        burstCtx.arc(p.x, p.y, p.size * 0.36, 0, Math.PI * 2);
        burstCtx.fill();
        burstCtx.restore();
      }
    }

    if (burstParticles.length > 0) {
      requestAnimationFrame(animateBurst);
    } else {
      burstAnimating = false;
      burstCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function triggerHeartBurst(originX, originY, count = 38) {
    if (!burstCtx || REDUCED_MOTION) return;

    const palette = ['#D8B4FE', '#C084FC', '#10B981', '#34D399', '#F3F5F9'];
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 2.6 + Math.random() * 5.2;
      burstParticles.push({
        x: originX + (Math.random() - 0.5) * 28,
        y: originY + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        gravity: 0.08 + Math.random() * 0.05,
        size: 8 + Math.random() * 11,
        rotation: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 0.06,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind: Math.random() > 0.35 ? 'heart' : 'spark',
        life: 1,
        decay: 0.011 + Math.random() * 0.01,
      });
    }

    if (!burstAnimating) {
      burstAnimating = true;
      requestAnimationFrame(animateBurst);
    }
  }

  if (sendHugBtn) {
    sendHugBtn.addEventListener('click', () => {
      hugCount += 1;
      const rect = sendHugBtn.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);

      if (hugFeedback) {
        const msg = HUG_MESSAGES[(hugCount - 1) % HUG_MESSAGES.length];
        hugFeedback.textContent = hugCount > 1 ? `${msg} (${hugCount} abraços)` : msg;
      }
    });
  }

  /* ========================================================================
     9. PARTÍCULAS SUTIS FLUTUANDO NO FUNDO
     ======================================================================== */
  const ambientCanvas = document.getElementById('ambientCanvas');
  const ambientCtx = ambientCanvas ? ambientCanvas.getContext('2d') : null;
  let ambientParticles = [];
  let ambientRafId = null;

  function initAmbientParticles() {
    if (!ambientCanvas || !ambientCtx || REDUCED_MOTION) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    ambientCanvas.width = width * dpr;
    ambientCanvas.height = height * dpr;
    ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particleCount = width < 640 ? 24 : 42;
    const colors = [
      'rgba(216, 180, 254, 0.42)', // Lilás claro
      'rgba(192, 132, 252, 0.32)', // Lilás médio
      'rgba(52, 211, 153, 0.36)',  // Verde esmeralda claro
      'rgba(16, 185, 129, 0.28)',  // Verde esmeralda
    ];

    ambientParticles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.14 - Math.random() * 0.26,
      color: colors[Math.floor(Math.random() * colors.length)],
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function renderAmbient() {
    if (!ambientCtx || document.hidden || REDUCED_MOTION) return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    ambientCtx.clearRect(0, 0, width, height);

    ambientParticles.forEach((p) => {
      p.phase += 0.012;
      p.x += p.vx + Math.sin(p.phase) * 0.08;
      p.y += p.vy;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      ambientCtx.beginPath();
      ambientCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ambientCtx.fillStyle = p.color;
      ambientCtx.fill();
    });

    ambientRafId = requestAnimationFrame(renderAmbient);
  }

  function startAmbientLoop() {
    if (REDUCED_MOTION || !ambientCtx) return;
    if (ambientRafId) cancelAnimationFrame(ambientRafId);
    ambientRafId = requestAnimationFrame(renderAmbient);
  }

  /* ========================================================================
     10. SCROLL REVEAL & PROGRESSO DA LINHA DO TEMPO
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !REDUCED_MOTION) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const scrollProgressEl = document.getElementById('scrollProgress');
  const timelineEl = document.getElementById('timeline');
  const timelineProgressEl = document.getElementById('timelineLineProgress');
  let scrollTicking = false;

  function updateScrollDecorations() {
    scrollTicking = false;

    // Barra global no topo
    if (scrollProgressEl) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      scrollProgressEl.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    }

    // Linha central da Timeline iluminando conforme o scroll
    if (timelineEl && timelineProgressEl) {
      const rect = timelineEl.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.58;
      const progress = (viewportMid - rect.top) / rect.height;
      const clamped = Math.min(1, Math.max(0, progress));
      timelineProgressEl.style.height = `${(clamped * 100).toFixed(1)}%`;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollDecorations);
      }
    },
    { passive: true }
  );

  /* ========================================================================
     10.5. MAPA ESTELAR INTERATIVO — O CÉU DE 08/03/2026 (HEMISFÉRIO SUL)
     ======================================================================== */
  const starMapCanvas = document.getElementById('starMapCanvas');
  const toggleConstellationsBtn = document.getElementById('toggleConstellationsBtn');

  if (starMapCanvas) {
    const skyCtx = starMapCanvas.getContext('2d');
    let showConstellations = false;

    // Gerador determinístico para estrelas de fundo fixas
    function createSeededRandom(seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    }

    const rand = createSeededRandom(20260308);
    const bgStars = Array.from({ length: 230 }, () => {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.94;
      const tintPick = rand();
      let color = '#F4F6FB';
      if (tintPick > 0.78) color = '#D8B4FE';
      else if (tintPick > 0.62) color = '#99F6E4';
      return {
        nx: Math.cos(angle) * dist,
        ny: Math.sin(angle) * dist,
        size: 0.55 + rand() * 1.45,
        alpha: 0.25 + rand() * 0.72,
        color,
      };
    });

    // Constelações visíveis no céu do Brasil no início de março à noite
    // Coordenadas normalizadas (-1 a 1) a partir do centro do disco celeste
    const CONSTELLATIONS = [
      {
        name: 'Cruzeiro do Sul',
        labelPos: [0.34, 0.55],
        stars: [
          { x: 0.24, y: 0.48, r: 2.8, bright: true }, // Acrux
          { x: 0.34, y: 0.38, r: 2.3, bright: true }, // Mimosa
          { x: 0.22, y: 0.31, r: 2.2 }, // Gacrux
          { x: 0.14, y: 0.40, r: 1.8 }, // Imai
        ],
        lines: [
          [0, 2],
          [1, 3],
        ],
      },
      {
        name: 'Órion',
        labelPos: [-0.42, -0.34],
        stars: [
          { x: -0.52, y: -0.14, r: 2.8, color: '#FDE68A', bright: true }, // Betelgeuse
          { x: -0.35, y: -0.06, r: 2.1 }, // Bellatrix
          { x: -0.46, y: -0.24, r: 2.0 }, // Alnitak
          { x: -0.41, y: -0.22, r: 2.1 }, // Alnilam
          { x: -0.36, y: -0.20, r: 2.0 }, // Mintaka
          { x: -0.44, y: -0.37, r: 1.9 }, // Saiph
          { x: -0.26, y: -0.31, r: 2.9, color: '#E0F2FE', bright: true }, // Rigel
        ],
        lines: [
          [0, 1],
          [0, 2],
          [1, 4],
          [2, 3],
          [3, 4],
          [2, 5],
          [4, 6],
          [5, 6],
        ],
      },
      {
        name: 'Cão Maior (Sírius)',
        labelPos: [-0.14, 0.08],
        stars: [
          { x: -0.12, y: -0.06, r: 3.6, color: '#FFFFFF', bright: true }, // Sírius
          { x: -0.22, y: 0.02, r: 2.0 }, // Mirzam
          { x: -0.04, y: 0.10, r: 2.0 }, // Wezen
          { x: -0.11, y: 0.16, r: 2.2 }, // Adhara
          { x: 0.05, y: 0.15, r: 1.7 }, // Aludra
        ],
        lines: [
          [0, 1],
          [0, 2],
          [2, 3],
          [2, 4],
        ],
      },
      {
        name: 'Carina (Canopus)',
        labelPos: [0.02, 0.36],
        stars: [
          { x: -0.06, y: 0.30, r: 3.3, color: '#FEF9C3', bright: true }, // Canopus
          { x: 0.06, y: 0.44, r: 2.1 }, // Avior
          { x: 0.12, y: 0.56, r: 2.2 }, // Miaplacidus
        ],
        lines: [
          [0, 1],
          [1, 2],
        ],
      },
      {
        name: 'Centauro',
        labelPos: [0.56, 0.44],
        stars: [
          { x: 0.48, y: 0.50, r: 2.9, bright: true }, // Alpha Centauri
          { x: 0.42, y: 0.46, r: 2.6, bright: true }, // Hadar
          { x: 0.54, y: 0.32, r: 2.0 }, // Menkent
        ],
        lines: [
          [0, 1],
          [1, 2],
        ],
      },
      {
        name: 'Leão',
        labelPos: [0.46, -0.44],
        stars: [
          { x: 0.30, y: -0.36, r: 2.6, bright: true }, // Regulus
          { x: 0.38, y: -0.46, r: 2.1 }, // Algieba
          { x: 0.49, y: -0.48, r: 1.9 }, // Zosma
          { x: 0.60, y: -0.38, r: 2.3 }, // Denebola
          { x: 0.47, y: -0.34, r: 1.8 }, // Chertan
        ],
        lines: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 0],
        ],
      },
      {
        name: 'Gêmeos',
        labelPos: [-0.04, -0.62],
        stars: [
          { x: -0.10, y: -0.58, r: 2.5, bright: true }, // Castor
          { x: -0.02, y: -0.54, r: 2.6, bright: true }, // Pollux
          { x: -0.18, y: -0.46, r: 1.8 },
          { x: -0.09, y: -0.41, r: 1.9 },
        ],
        lines: [
          [0, 1],
          [0, 2],
          [1, 3],
          [2, 3],
        ],
      },
    ];

    function drawStarMap() {
      if (!skyCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const displaySize = starMapCanvas.clientWidth || 380;
      starMapCanvas.width = displaySize * dpr;
      starMapCanvas.height = displaySize * dpr;
      skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = displaySize / 2;
      const cy = displaySize / 2;
      const radius = displaySize / 2 - 4;

      skyCtx.clearRect(0, 0, displaySize, displaySize);
      skyCtx.save();
      skyCtx.beginPath();
      skyCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      skyCtx.clip();

      // Fundo noturno profundo
      const bgGrad = skyCtx.createRadialGradient(cx, cy * 0.85, radius * 0.1, cx, cy, radius);
      bgGrad.addColorStop(0, '#131A2D');
      bgGrad.addColorStop(0.58, '#0B101D');
      bgGrad.addColorStop(1, '#06080E');
      skyCtx.fillStyle = bgGrad;
      skyCtx.fillRect(0, 0, displaySize, displaySize);

      // Faixa sutil da Via Láctea em lilás e esmeralda
      skyCtx.save();
      skyCtx.translate(cx, cy);
      skyCtx.rotate(-0.62);
      const mwGrad = skyCtx.createLinearGradient(-radius, 0, radius, 0);
      mwGrad.addColorStop(0, 'rgba(16, 185, 129, 0.02)');
      mwGrad.addColorStop(0.35, 'rgba(52, 211, 153, 0.09)');
      mwGrad.addColorStop(0.65, 'rgba(216, 180, 254, 0.11)');
      mwGrad.addColorStop(1, 'rgba(192, 132, 252, 0.02)');
      skyCtx.fillStyle = mwGrad;
      skyCtx.fillRect(-radius, -radius * 0.22, radius * 2, radius * 0.44);
      skyCtx.restore();

      // Grade celeste delicada
      skyCtx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      skyCtx.lineWidth = 1;
      [0.35, 0.68].forEach((ratio) => {
        skyCtx.beginPath();
        skyCtx.arc(cx, cy, radius * ratio, 0, Math.PI * 2);
        skyCtx.stroke();
      });

      skyCtx.setLineDash([4, 6]);
      skyCtx.beginPath();
      skyCtx.moveTo(cx - radius, cy);
      skyCtx.lineTo(cx + radius, cy);
      skyCtx.moveTo(cx, cy - radius);
      skyCtx.lineTo(cx, cy + radius);
      skyCtx.stroke();
      skyCtx.setLineDash([]);

      // Estrelas de fundo
      bgStars.forEach((s) => {
        skyCtx.globalAlpha = s.alpha;
        skyCtx.fillStyle = s.color;
        skyCtx.beginPath();
        skyCtx.arc(cx + s.nx * radius, cy + s.ny * radius, s.size, 0, Math.PI * 2);
        skyCtx.fill();
      });
      skyCtx.globalAlpha = 1;

      // Constelações
      CONSTELLATIONS.forEach((constellation) => {
        if (showConstellations) {
          skyCtx.strokeStyle = 'rgba(216, 180, 254, 0.34)';
          skyCtx.lineWidth = 1.15;
          constellation.lines.forEach(([fromIdx, toIdx]) => {
            const a = constellation.stars[fromIdx];
            const b = constellation.stars[toIdx];
            skyCtx.beginPath();
            skyCtx.moveTo(cx + a.x * radius, cy + a.y * radius);
            skyCtx.lineTo(cx + b.x * radius, cy + b.y * radius);
            skyCtx.stroke();
          });
        }

        constellation.stars.forEach((star) => {
          const sx = cx + star.x * radius;
          const sy = cy + star.y * radius;
          skyCtx.save();
          if (star.bright) {
            skyCtx.shadowBlur = 12;
            skyCtx.shadowColor = star.color || '#D8B4FE';
          }
          skyCtx.fillStyle = star.color || '#FFFFFF';
          skyCtx.beginPath();
          skyCtx.arc(sx, sy, star.r, 0, Math.PI * 2);
          skyCtx.fill();
          skyCtx.restore();
        });

        if (showConstellations) {
          const lx = cx + constellation.labelPos[0] * radius;
          const ly = cy + constellation.labelPos[1] * radius;
          skyCtx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
          skyCtx.fillStyle = 'rgba(226, 232, 240, 0.82)';
          skyCtx.textAlign = 'center';
          skyCtx.fillText(constellation.name, lx, ly);
        }
      });

      skyCtx.restore();

      // Anel externo astronômico
      skyCtx.strokeStyle = 'rgba(216, 180, 254, 0.28)';
      skyCtx.lineWidth = 1.5;
      skyCtx.beginPath();
      skyCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      skyCtx.stroke();
    }

    drawStarMap();
    window.addEventListener('resize', drawStarMap);

    if (toggleConstellationsBtn) {
      toggleConstellationsBtn.addEventListener('click', () => {
        showConstellations = !showConstellations;
        toggleConstellationsBtn.setAttribute('aria-pressed', String(showConstellations));
        toggleConstellationsBtn.textContent = showConstellations
          ? 'Ocultar linhas do céu'
          : 'Mostrar linhas do céu';
        drawStarMap();
      });
    }
  }

  /* ========================================================================
     10.6. QUIZ DA NOSSA HISTÓRIA (PERGUNTAS PERSONALIZADAS — FÁCIL DE EDITAR)
     ======================================================================== */
  const QUIZ_QUESTIONS = [
    {
      question: 'Onde foi nosso primeiro beijo?',
      options: [
        'No Centro de Inovações',
        'Na Livraria Leitura',
        'No Rex',
        'No Parque Municipal',
      ],
      correctIndex: 1,
      feedbackCorrect: 'Na Livraria Leitura — o melhor começo de história possível!',
      feedbackWrong: 'Foi na Livraria Leitura, onde tudo realmente começou!',
    },
    {
      question: 'Qual matéria nós viramos a noite estudando no Centro de Inovações em 31/03/2026?',
      options: ['Cálculo 2', 'Física 3', 'OP1', 'Termodinâmica'],
      correctIndex: 2,
      feedbackCorrect: 'OP1! Parceria até no caos da madrugada.',
      feedbackWrong: 'Foi OP1 — noite virada no Centro de Inovações!',
    },
    {
      question: 'Onde a gente tirou minha foto favorita?',
      options: [
        'Encontro Zero (18/12/2025)',
        'Cerimônia de Posse da PROTEQ (14/05/2026)',
        'Date de Planejamento de Hobbies (12/08/2026)',
        'Conhecendo Meus Pais (29/10/2026)',
      ],
      correctIndex: 1,
      feedbackCorrect: 'Cerimônia de Posse da PROTEQ — disparado a minha foto favorita!',
      feedbackWrong: 'Foi na Cerimônia de Posse da PROTEQ em 14/05/2026!',
    },
    {
      question: 'O que a gente comeu no Encontro Zero?',
      options: [
        'Sorvete e banoffee',
        'Doce de abacaxi e croissant',
        'Torta de porco com abacaxi e croissant',
        'Croissant e milkshake',
      ],
      correctIndex: 2,
      feedbackCorrect: 'Torta de porco com abacaxi e croissant — memória afiada desde o Encontro Zero!',
      feedbackWrong: 'Foi torta de porco com abacaxi e croissant no Encontro Zero!',
    },
    {
      question: 'Qual é o evento obrigatório de todas as sextas?',
      options: ['Hambúrguer Getz', 'Pizza Napo', 'Sushi assistindo algo', 'Macarrão caseiro'],
      correctIndex: 2,
      feedbackCorrect: 'Sushi às sextas! (Mas o macarrão do Pedro continua no pódio dela).',
      feedbackWrong: 'É sushi às sextas assistindo algo — o nosso ritual oficial!',
    },
    {
      question: 'Que dia a gente começou a namorar não oficialmente?',
      options: ['8 de fevereiro', '28 de fevereiro', '18 de janeiro', '18 de fevereiro'],
      correctIndex: 0,
      feedbackCorrect: '8 de fevereiro — acertou em cheio a nossa data secreta!',
      feedbackWrong: 'Foi dia 8 de fevereiro — a nossa data secreta antes mesmo do oficial!',
    },
  ];

  const quizBody = document.getElementById('quizBody');
  const quizResult = document.getElementById('quizResult');
  const quizStepBadge = document.getElementById('quizStepBadge');
  const quizQuestionEl = document.getElementById('quizQuestion');
  const quizOptionsEl = document.getElementById('quizOptions');
  const quizFeedbackEl = document.getElementById('quizFeedback');
  const quizNextBtn = document.getElementById('quizNextBtn');
  const quizScoreText = document.getElementById('quizScoreText');
  const quizResultTitle = document.getElementById('quizResultTitle');
  const quizResultDesc = document.getElementById('quizResultDesc');
  const quizRestartBtn = document.getElementById('quizRestartBtn');

  let quizIndex = 0;
  let quizScore = 0;

  function renderQuizQuestion() {
    if (!quizQuestionEl || !quizOptionsEl) return;
    const item = QUIZ_QUESTIONS[quizIndex];
    if (quizStepBadge) quizStepBadge.textContent = `${quizIndex + 1} / ${QUIZ_QUESTIONS.length}`;
    quizQuestionEl.textContent = item.question;
    quizFeedbackEl.textContent = '';
    if (quizNextBtn) quizNextBtn.hidden = true;

    quizOptionsEl.innerHTML = '';
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';
      btn.textContent = optText;
      btn.addEventListener('click', () => handleQuizAnswer(idx, btn));
      quizOptionsEl.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIndex, clickedBtn) {
    const item = QUIZ_QUESTIONS[quizIndex];
    const buttons = Array.from(quizOptionsEl.querySelectorAll('.quiz-option-btn'));
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === item.correctIndex) b.classList.add('is-correct');
    });

    if (selectedIndex === item.correctIndex) {
      quizScore += 1;
      quizFeedbackEl.textContent = item.feedbackCorrect;
    } else {
      clickedBtn.classList.add('is-wrong');
      quizFeedbackEl.textContent = item.feedbackWrong;
    }

    if (quizNextBtn) {
      quizNextBtn.textContent =
        quizIndex === QUIZ_QUESTIONS.length - 1 ? 'Ver resultado →' : 'Próxima pergunta →';
      quizNextBtn.hidden = false;
    }
  }

  function showQuizResult() {
    if (!quizBody || !quizResult) return;
    quizBody.hidden = true;
    quizResult.hidden = false;
    if (quizStepBadge) quizStepBadge.textContent = 'Fim';
    if (quizScoreText) quizScoreText.textContent = `${quizScore}/${QUIZ_QUESTIONS.length}`;

    if (quizScore === QUIZ_QUESTIONS.length) {
      quizResultTitle.textContent = 'Gabaritou! +2 pontos para você!';
      quizResultDesc.textContent =
        'Memória impecável de cada detalhe de 2026 — ganhou direito a escolher o próximo sushi.';
      const rect = quizResult.getBoundingClientRect();
      triggerHeartBurst(rect.left + rect.width / 2, rect.top + 80, 32);
    } else if (quizScore >= 4) {
      quizResultTitle.textContent = 'Mandou muito bem!';
      quizResultDesc.textContent =
        'Quase perfeito — sinal de que precisamos criar ainda mais memórias em 2027.';
    } else {
      quizResultTitle.textContent = 'Hora de rever nossa linha do tempo!';
      quizResultDesc.textContent =
        'Mas tudo bem, o que vale é continuar colecionando momentos juntos.';
    }
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      quizIndex += 1;
      if (quizIndex < QUIZ_QUESTIONS.length) {
        renderQuizQuestion();
      } else {
        showQuizResult();
      }
    });
  }

  if (quizRestartBtn) {
    quizRestartBtn.addEventListener('click', () => {
      quizIndex = 0;
      quizScore = 0;
      quizResult.hidden = true;
      quizBody.hidden = false;
      renderQuizQuestion();
    });
  }

  renderQuizQuestion();

  /* ========================================================================
     10.7. ROLETA DE ENCONTROS 2027 (ESTILO LOVEPANDA — FÁCIL DE EDITAR)
     ======================================================================== */
  const wheelCanvas = document.getElementById('dateWheelCanvas');
  const spinWheelBtn = document.getElementById('spinWheelBtn');
  const wheelResultEl = document.getElementById('wheelResult');

  const WHEEL_SLICES = [
    { label: 'Parque Municipal', detail: 'Ir no Parque Municipal curtir o dia juntos.' },
    { label: 'Fazer sushi juntos', detail: 'Fazer sushi caseiro juntos do zero (e ver quem enrola melhor!).' },
    { label: 'Viajar juntos', detail: 'Escolher um destino especial e cair na estrada juntos.' },
    { label: 'Bater perna no centro', detail: 'Ir bater perna no centro sem pressa, só curtindo a companhia.' },
    { label: 'Ir pra praia', detail: 'Ir pra praia aproveitar o mar e o pôr do sol lado a lado.' },
  ];

  if (wheelCanvas) {
    const wCtx = wheelCanvas.getContext('2d');
    const sliceColors = [
      '#142926', // Esmeralda escuro
      '#221A33', // Lilás escuro
      '#13222B', // Ardósia profunda
      '#281B38', // Roxo suave escuro
    ];
    let wheelRotation = 0;
    let wheelSpinning = false;

    function drawDateWheel(rotationRad) {
      if (!wCtx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = wheelCanvas.clientWidth || 290;
      wheelCanvas.width = size * dpr;
      wheelCanvas.height = size * dpr;
      wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 4;
      const sliceAngle = (Math.PI * 2) / WHEEL_SLICES.length;

      wCtx.clearRect(0, 0, size, size);

      WHEEL_SLICES.forEach((slice, i) => {
        const start = rotationRad + i * sliceAngle;
        const end = start + sliceAngle;

        wCtx.beginPath();
        wCtx.moveTo(cx, cy);
        wCtx.arc(cx, cy, radius, start, end);
        wCtx.closePath();
        wCtx.fillStyle = sliceColors[i % sliceColors.length];
        wCtx.fill();

        wCtx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        wCtx.lineWidth = 1;
        wCtx.stroke();

        // Texto da fatia
        wCtx.save();
        wCtx.translate(cx, cy);
        wCtx.rotate(start + sliceAngle / 2);
        wCtx.textAlign = 'right';
        wCtx.textBaseline = 'middle';
        wCtx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
        wCtx.fillStyle = i % 2 === 0 ? '#6EE7B7' : '#E9D5FF';
        wCtx.fillText(slice.label, radius - 12, 0, radius - 36);
        wCtx.restore();
      });

      // Miolo central elegante
      const hubGrad = wCtx.createLinearGradient(cx - 18, cy - 18, cx + 18, cy + 18);
      hubGrad.addColorStop(0, '#34D399');
      hubGrad.addColorStop(1, '#D8B4FE');
      wCtx.beginPath();
      wCtx.arc(cx, cy, 17, 0, Math.PI * 2);
      wCtx.fillStyle = hubGrad;
      wCtx.fill();

      wCtx.beginPath();
      wCtx.arc(cx, cy, 11, 0, Math.PI * 2);
      wCtx.fillStyle = '#0A0C10';
      wCtx.fill();
    }

    drawDateWheel(wheelRotation);
    window.addEventListener('resize', () => drawDateWheel(wheelRotation));

    if (spinWheelBtn) {
      spinWheelBtn.addEventListener('click', () => {
        if (wheelSpinning) return;
        wheelSpinning = true;
        spinWheelBtn.disabled = true;
        if (wheelResultEl) {
          wheelResultEl.classList.remove('has-winner');
          wheelResultEl.textContent = 'Girando a roleta...';
        }

        const startRot = wheelRotation;
        const extraTurns = (5 + Math.random() * 2.5) * Math.PI * 2;
        const duration = REDUCED_MOTION ? 200 : 4000;
        const startTime = performance.now();

        function step(now) {
          const t = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          wheelRotation = startRot + extraTurns * eased;
          drawDateWheel(wheelRotation);

          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            wheelSpinning = false;
            spinWheelBtn.disabled = false;

            // Calcula exatamente qual fatia parou sob o ponteiro no topo (-90 graus)
            const sliceAngle = (Math.PI * 2) / WHEEL_SLICES.length;
            const pointerAngle = -Math.PI / 2;
            let normalized = (pointerAngle - wheelRotation) % (Math.PI * 2);
            if (normalized < 0) normalized += Math.PI * 2;
            const winnerIdx = Math.floor(normalized / sliceAngle) % WHEEL_SLICES.length;
            const winner = WHEEL_SLICES[winnerIdx];

            if (wheelResultEl) {
              wheelResultEl.classList.add('has-winner');
              wheelResultEl.textContent = `${winner.label}: ${winner.detail}`;
            }

            const rect = wheelCanvas.getBoundingClientRect();
            triggerHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
          }
        }

        requestAnimationFrame(step);
      });
    }
  }

  /* ========================================================================
     10.8. VALES / CUPONS DO AMOR (RESGATE INTERATIVO COM LOCALSTORAGE)
     ======================================================================== */
  const COUPONS_STORAGE_KEY = 'pj2026_redeemed_coupons';
  let redeemedCoupons = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(COUPONS_STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) redeemedCoupons = new Set(saved);
  } catch {
    redeemedCoupons = new Set();
  }

  function saveCoupons() {
    try {
      localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify([...redeemedCoupons]));
    } catch {
      // Ignora se localStorage estiver bloqueado
    }
  }

  document.querySelectorAll('.coupon-card').forEach((card) => {
    const id = card.dataset.couponId;
    const btn = card.querySelector('[data-coupon-btn]');
    if (!id || !btn) return;

    function syncCard(isRedeemed) {
      card.classList.toggle('is-redeemed', isRedeemed);
      btn.textContent = isRedeemed ? '✓ Vale resgatado!' : 'Resgatar vale';
      btn.setAttribute('aria-pressed', String(isRedeemed));
    }

    syncCard(redeemedCoupons.has(id));

    btn.addEventListener('click', () => {
      const nowRedeemed = !redeemedCoupons.has(id);
      if (nowRedeemed) {
        redeemedCoupons.add(id);
        const rect = btn.getBoundingClientRect();
        triggerHeartBurst(rect.left + rect.width / 2, rect.top, 24);
      } else {
        redeemedCoupons.delete(id);
      }
      syncCard(nowRedeemed);
      saveCoupons();
    });
  });

  /* ========================================================================
     10.9. LISTA DE PLANOS & HOBBIES PARA 2027 (CHECKLIST INTERATIVO)
     ======================================================================== */
  const PLANS_STORAGE_KEY = 'pj2026_plans_2027';
  const planCheckboxes = Array.from(document.querySelectorAll('#plansList input[type="checkbox"]'));
  const plansCountEl = document.getElementById('plansCount');
  const plansProgressBar = document.getElementById('plansProgressBar');

  let completedPlans = new Set();
  try {
    const savedPlans = JSON.parse(localStorage.getItem(PLANS_STORAGE_KEY) || '[]');
    if (Array.isArray(savedPlans)) completedPlans = new Set(savedPlans);
  } catch {
    completedPlans = new Set();
  }

  function updatePlansUI() {
    const total = planCheckboxes.length;
    const done = planCheckboxes.filter((cb) => cb.checked).length;
    if (plansCountEl) plansCountEl.textContent = `${done} / ${total}`;
    if (plansProgressBar) {
      const pct = total > 0 ? (done / total) * 100 : 0;
      plansProgressBar.style.width = `${pct.toFixed(1)}%`;
    }
  }

  planCheckboxes.forEach((cb) => {
    const id = cb.dataset.planId;
    if (id && completedPlans.has(id)) cb.checked = true;

    cb.addEventListener('change', () => {
      if (id) {
        if (cb.checked) {
          completedPlans.add(id);
          const rect = cb.parentElement.getBoundingClientRect();
          triggerHeartBurst(rect.left + 24, rect.top + 14, 14);
        } else {
          completedPlans.delete(id);
        }
        try {
          localStorage.setItem(PLANS_STORAGE_KEY, JSON.stringify([...completedPlans]));
        } catch {
          // Ignora se localStorage estiver bloqueado
        }
      }
      updatePlansUI();
    });
  });
  updatePlansUI();

  /* ========================================================================
     10.10. BOTÃO DA MINI-PLAYLIST INTEGRADO AO PLAYER DE DRACULA
     ======================================================================== */
  const playlistDraculaBtn = document.getElementById('playlistDraculaBtn');
  if (playlistDraculaBtn && playPauseBtn) {
    playlistDraculaBtn.addEventListener('click', () => {
      playPauseBtn.click();
    });
  }

  // Inicializações e listeners de resize/visibilidade
  resizeBurstCanvas();
  initAmbientParticles();
  startAmbientLoop();
  updateScrollDecorations();

  window.addEventListener('resize', () => {
    resizeBurstCanvas();
    initAmbientParticles();
    updateScrollDecorations();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ambientRafId) {
      cancelAnimationFrame(ambientRafId);
      ambientRafId = null;
    } else if (!document.hidden) {
      startAmbientLoop();
    }
  });
})();
