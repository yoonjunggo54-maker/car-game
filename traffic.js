// ==========================================
// အပိုင်း ၄ (က): Traffic ကားများနှင့် Collision
// ==========================================

const TrafficSystem = {
  cars: [],
  spawnTimer: 0,
  spawnInterval: 1.4,
  palette: [0x2b2d42, 0x3a86ff, 0xfb8500, 0x8ecae6, 0x52b788, 0xe0e1dd, 0x6a4c93],

  reset() {
    for (const item of this.cars) {
      GameScene.scene.remove(item.mesh);
    }
    this.cars = [];
    this.spawnTimer = 0.6;
    this.spawnInterval = 1.45;
  },

  spawnCar() {
    // ဘယ်လမ်းကြောင်းမှာ ကားထွက်မလဲ ရွေးချယ်ခြင်း (တစ်ခါထွက်ရင် ၁ စီး သို့ ၂ စီး)
    const availableLanes = [0, 1, 2];
    const count = Math.random() < 0.35 ? 2 : 1;

    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * availableLanes.length);
      const laneIndex = availableLanes.splice(idx, 1)[0];
      const color = this.palette[Math.floor(Math.random() * this.palette.length)];

      const mesh = CarSystem.createCarMesh(color, false);
      const x = GameScene.lanePositions[laneIndex];
      const z = -140 - Math.random() * 25;
      mesh.position.set(x, 0, z);

      GameScene.scene.add(mesh);

      this.cars.push({
        mesh,
        laneIndex,
        speed: 10 + Math.random() * 8 // AI ကားများ၏ ကိုယ်ပိုင်အရှိန်
      });
    }
  },

  update(dt, playerSpeed) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnCar();
      // ကစားသူအရှိန်မြန်လာလေ ကားထွက်တာ ပိုစိပ်လာလေ
      const dynamicInterval = Math.max(0.68, 1.65 - (playerSpeed - 22) * 0.022);
      this.spawnTimer = dynamicInterval;
    }

    for (let i = this.cars.length - 1; i >= 0; i--) {
      const item = this.cars[i];
      // Player အရှိန်နှင့် AI အရှိန် ကွာခြားချက်အတိုင်း ရှေ့တိုး/နောက်ဆုတ်
      item.mesh.position.z += (playerSpeed - item.speed) * dt;

      // ဘီးများလည်စေခြင်း
      for (const w of item.mesh.userData.wheels) {
        w.rotation.x -= item.speed * dt * 0.85;
      }

      // မျက်နှာပြင်အပြင် ရောက်သွားသော ကားများကို ဖျက်ခြင်း
      if (item.mesh.position.z > 18) {
        GameScene.scene.remove(item.mesh);
        this.cars.splice(i, 1);
      }
    }
  },

  checkCollision(playerMesh) {
    const px = playerMesh.position.x;
    const pz = playerMesh.position.z;

    for (const item of this.cars) {
      const tx = item.mesh.position.x;
      const tz = item.mesh.position.z;

      // ကားအကျယ် ~1.6m၊ အရှည် ~3.8m ဖြင့် တိုက်မိမှု စစ်ဆေးခြင်း
      if (Math.abs(px - tx) < 1.62 && Math.abs(pz - tz) < 3.85) {
        return true;
      }
    }
    return false;
  }
};
