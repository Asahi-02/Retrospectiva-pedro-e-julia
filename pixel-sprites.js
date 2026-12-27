/* ==========================================================================
   PEDRO & JÚLIA — MOTOR DE SPRITES HI-BIT PIXEL ART (ALTA NITIDEZ)
   6 cenas animadas em loop a partir de sprite strips PNG transparentes (4 quadros)
   ========================================================================== */

(() => {
  'use strict';

  const SCENES = [
    {
      id: 'caminhando',
      src: 'assets/sprites/caminhando.png',
      title: 'Caminhando de Mãos Dadas',
      tag: 'Passeio',
      desc: 'Andando juntinhos de mãos dadas pelo parque com florzinhas e coraçãozinho.',
      fps: 4.5,
      frames: 4,
      motion: 'walk',
    },
    {
      id: 'malhando',
      src: 'assets/sprites/malhando.png',
      title: 'Malhando Juntos',
      tag: 'Treino 2027',
      desc: 'Foco total na meta de 2027: levantando halteres em sincronia!',
      fps: 3.4,
      frames: 4,
      motion: 'none',
    },
    {
      id: 'comendo',
      src: 'assets/sprites/comendo.png',
      title: 'Comendo Sushi Juntos',
      tag: 'Sexta-feira',
      desc: 'O ritual oficial de sexta: sushi na mesa, hashi e sorriso de ponta a ponta.',
      fps: 2.2,
      frames: 4,
      motion: 'none',
    },
    {
      id: 'estudando',
      src: 'assets/sprites/estudando.png',
      title: 'Estudando Juntos',
      tag: 'Parceria OP1',
      desc: 'Caderno, notebook, cafezinho saindo fumaça e o copo Stanley lilás dela.',
      fps: 2.4,
      frames: 4,
      motion: 'none',
    },
    {
      id: 'dormindo',
      src: 'assets/sprites/dormindo.png',
      title: 'Dormindo Juntos',
      tag: 'Soneca',
      desc: 'Cochilo aconchegante no sofá debaixo da mantinha lilás com Zzz subindo.',
      fps: 2.0,
      frames: 4,
      motion: 'breathe',
    },
    {
      id: 'abraco',
      src: 'assets/sprites/abraco.png',
      title: 'Abraço Apertado',
      tag: 'Carinho',
      desc: 'Aquele abraço que recarrega todas as energias com corações lilás e esmeralda.',
      fps: 2.6,
      frames: 4,
      motion: 'sway',
      batch: 'integrated',
    },
    {
      id: 'sentados',
      src: 'assets/sprites/sentados.png',
      title: 'Sentadinhos na Borda da Foto',
      tag: 'NOVO • Polaroid',
      desc: 'Sentados de mãos dadas balançando as pernas — feito sob medida pra encaixar em cima da moldura das fotos!',
      fps: 2.8,
      frames: 4,
      motion: 'none',
      batch: 'new',
    },
    {
      id: 'sorvete',
      src: 'assets/sprites/sorvete.png',
      title: 'Tomando um Sorvetinho',
      tag: 'NOVO • Piada Interna',
      desc: 'No banquinho do parque tomando sorvete juntinhos (e ansioso pela minha carta!).',
      fps: 2.4,
      frames: 4,
      motion: 'none',
      batch: 'new',
    },
    {
      id: 'cozinhando',
      src: 'assets/sprites/cozinhando.png',
      title: 'Macarrão do Pedro',
      tag: 'NOVO • Vale #01',
      desc: 'O chef oficial preparando o macarrão favorito dela com fumaça de coraçãozinho.',
      fps: 2.6,
      frames: 4,
      motion: 'none',
      batch: 'new',
    },
    {
      id: 'selfie',
      src: 'assets/sprites/selfie.png',
      title: 'Tirando Selfie',
      tag: 'NOVO • Packs',
      desc: 'Celular na mão, paz e amor da Júlia e flash de estrelinha piscando!',
      fps: 2.4,
      frames: 4,
      motion: 'none',
      batch: 'new',
    },
    {
      id: 'dancando',
      src: 'assets/sprites/dancando.png',
      title: 'Dançando ao som de Dracula',
      tag: 'NOVO • Playlist',
      desc: 'Girando e dançando juntinhos com notinhas musicais lilás e esmeralda.',
      fps: 3.2,
      frames: 4,
      motion: 'walk',
      batch: 'new',
    },
  ];

  window.PJPixelSprites = {
    SCENES,
    mount(containerEl, sceneId, speedMultiplier = 1) {
      const scene = SCENES.find((s) => s.id === sceneId) || SCENES[0];
      const spriteEl = document.createElement('div');
      spriteEl.className = `hibit-sprite hibit-motion-${scene.motion}`;
      spriteEl.setAttribute('role', 'img');
      spriteEl.setAttribute('aria-label', `Animação em pixel art: ${scene.title}`);
      spriteEl.style.backgroundImage = `url("${scene.src}")`;
      spriteEl.style.backgroundSize = `${scene.frames * 100}% 100%`;
      spriteEl.style.backgroundPosition = '0% 0%';
      containerEl.innerHTML = '';
      containerEl.appendChild(spriteEl);

      let frame = 0;
      let lastTime = 0;
      let rafId = null;
      let speed = speedMultiplier;
      let isVisible = true;
      const prefersReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function tick(now) {
        if (!isVisible) {
          rafId = null;
          return;
        }
        const interval = 1000 / (scene.fps * speed);
        if (!lastTime || now - lastTime >= interval) {
          lastTime = now;
          const pct = (frame / (scene.frames - 1)) * 100;
          spriteEl.style.backgroundPosition = `${pct}% 0%`;
          frame = (frame + 1) % scene.frames;
        }
        rafId = requestAnimationFrame(tick);
      }

      function start() {
        if (prefersReduced || rafId !== null) return;
        rafId = requestAnimationFrame(tick);
      }

      function stop() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      let observer = null;
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              isVisible = entry.isIntersecting;
              if (isVisible) start();
              else stop();
            });
          },
          { rootMargin: '140px 0px' }
        );
        observer.observe(containerEl);
      } else {
        start();
      }

      // Toque fofo interativo: solta coraçõezinhos ao clicar no sprite
      containerEl.addEventListener('click', (e) => {
        e.stopPropagation();
        spriteEl.classList.remove('is-popping');
        void spriteEl.offsetWidth;
        spriteEl.classList.add('is-popping');

        const heart = document.createElement('span');
        heart.className = 'pj-sprite-heart';
        heart.textContent = Math.random() > 0.5 ? '💜' : '💚';
        heart.style.left = `${38 + Math.random() * 24}%`;
        containerEl.appendChild(heart);
        setTimeout(() => heart.remove(), 950);
      });

      return {
        setSpeed(nextSpeed) {
          speed = nextSpeed;
        },
        destroy() {
          stop();
          if (observer) observer.disconnect();
        },
      };
    },
    autoMount() {
      const nodes = document.querySelectorAll('[data-pj-sprite]');
      nodes.forEach((el) => {
        if (el.dataset.pjMounted === 'true') return;
        const sceneId = el.dataset.pjSprite;
        const speed = Number(el.dataset.pjSpeed || 1);
        el.dataset.pjMounted = 'true';
        this.mount(el, sceneId, speed);
      });
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.PJPixelSprites.autoMount());
  } else {
    window.PJPixelSprites.autoMount();
  }
})();
