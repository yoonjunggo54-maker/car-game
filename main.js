// ==========================================
// အပိုင်း ၄ (ခ): ပင်မ ဂိမ်းထိန်းချုပ်မှု (Game Loop)
// ==========================================

const Game = {
  state: 'menu', // 'menu', 'playing', 'gameover'
  score: 0,
  bestScore: Number(localStorage.getItem('sunset_drive_best') || 0),
  lastTime: 0,
  isGas: false,
  isBrake: false,

  ui: {
    hud: document.getElementById('hud'),
    scoreVal: document.getElementById('score-val'),
    speedVal: document.getElementById('speed-val'),
    startScreen: document.getElementById('start-screen'),
    gameoverScreen: document.getElementById('gameover-screen'),
    finalScore: document.getElementById('final-score'),
    bestScore: document.getElementById('best-score'),
    controls: document.getElementById('controls'),
    startBtn: document.getElementById('start-btn'),
    retryBtn: document.getElementById('retry-btn'),
    btnLeft: document.getElementById('btn-left'),
    btnRight: document.getElementById('btn-right'),
    btnGas: document.getElementById('btn-gas'),
    btnBrake: document.getElementById('btn-brake')
  },

  init() {
    GameScene.init();
    PlayerCar.init();
    this.bindEvents();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  },

  startGame() {
    SoundSystem.init();
    this.state = 'playing';
    this.score = 0;
    this.isGas = false;
    this.isBrake = false;

    PlayerCar.reset();
    TrafficSystem.reset();

    this.ui.startScreen.classList.add('hidden');
    this.ui.gameoverScreen.classList.add('hidden');
    this.ui.hud.classList.remove('hidden');
    this.ui.controls.classList.remove('hidden');
  },

  endGame() {
    SoundSystem.playCrash();          
    SoundSystem.updateEngine(0, false); 
    this.state = 'gameover';
    const finalInt = Math.floor(this.score);
    if (finalInt > this.bestScore) {
      this.bestScore = finalInt;
      localStorage.setItem('sunset_drive_best', this.bestScore);
    }

    this.ui.finalScore.textContent = finalInt;
    this.ui.bestScore.textContent = this.bestScore;
    this.ui.controls.classList.add('hidden');
    this.ui.gameoverScreen.classList.remove('hidden');
  },

  bindEvents() {
    this.ui.startBtn.addEventListener('click', () => this.startGame());
    this.ui.retryBtn.addEventListener('click', () => this.startGame());

    // Touch Steering (ဘယ် / ညာ)
    const onLeft = (e) => {
      e.preventDefault();
      if (this.state === 'playing') PlayerCar.moveLeft();
      SoundSystem.playShift();
    };
    const onRight = (e) => {
      e.preventDefault();
      if (this.state === 'playing') PlayerCar.moveRight();
      SoundSystem.playShift();
    };
    this.ui.btnLeft.addEventListener('touchstart', onLeft, { passive: false });
    this.ui.btnLeft.addEventListener('mousedown', onLeft);
    this.ui.btnRight.addEventListener('touchstart', onRight, { passive: false });
    this.ui.btnRight.addEventListener('mousedown', onRight);

    // Touch Pedals (Gas / Brake)
    const bindHold = (el, flagName) => {
      const start = (e) => {
        e.preventDefault();
        this[flagName] = true;
        el.classList.add('active');
      };
      const end = (e) => {
        e.preventDefault();
        this[flagName] = false;
        el.classList.remove('active');
      };
      el.addEventListener('touchstart', start, { passive: false });
      el.addEventListener('touchend', end, { passive: false });
      el.addEventListener('touchcancel', end, { passive: false });
      el.addEventListener('mousedown', start);
      window.addEventListener('mouseup', () => {
        this[flagName] = false;
        el.classList.remove('active');
      });
    };
    bindHold(this.ui.btnGas, 'isGas');
    bindHold(this.ui.btnBrake, 'isBrake');

    // Keyboard Support (PC ဖြင့် စမ်းလျှင်)
    window.addEventListener('keydown', (e) => {
      if (this.state !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a') PlayerCar.moveLeft();
      if (e.key === 'ArrowRight' || e.key === 'd') PlayerCar.moveRight();
      if (e.key === 'ArrowUp' || e.key === 'w') this.isGas = true;
      if (e.key === 'ArrowDown' || e.key === 's') this.isBrake = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') this.isGas = false;
      if (e.key === 'ArrowDown' || e.key === 's') this.isBrake = false;
    });
  },

  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (this.state === 'playing') {
      PlayerCar.update(dt, this.isGas, this.isBrake);
      SoundSystem.updateEngine(PlayerCar.speed, true); 
      GameScene.update(PlayerCar.speed, dt);
      TrafficSystem.update(dt, PlayerCar.speed);

      // ကင်မရာကို ကားအနောက်မှ အနည်းငယ် လိုက်ရွှေ့ပေးခြင်း
      GameScene.camera.position.x += (PlayerCar.x * 0.45 - GameScene.camera.position.x) * 4 * dt;

      // အမှတ်နှင့် အရှိန်ပြကွက် update
      this.score += PlayerCar.speed * dt * 0.6;
      this.ui.scoreVal.textContent = Math.floor(this.score);
      this.ui.speedVal.textContent = Math.round(PlayerCar.speed * 3.6); // km/h ပုံစံပြောင်းခြင်း

      if (TrafficSystem.checkCollision(PlayerCar.mesh)) {
        this.endGame();
      }
    } else if (this.state === 'menu') {
      // Menu မျက်နှာပြင်တွင် လမ်းမကြီး ဖြည်းဖြည်းရွေ့နေစေခြင်း
      GameScene.update(12, dt);
    }

    GameScene.render();
  }
};

// ဂိမ်းစတင် load ခြင်း
window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
