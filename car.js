// ==========================================
// အပိုင်း ၃: ကားမော်ဒယ်လ် (Realistic 3D) နှင့် Physics
// ==========================================

const CarSystem = {
  // ဘယ်ကားမဆို (Player & Traffic) အချိုးအစားကျကျ ဆောက်ပေးမည့် Function
  createCarMesh(colorHex = 0xe63946, isPlayer = false) {
    const car = new THREE.Group();

    // ကားဆေးသား (Metallic Paint - နေဝင်ရောင် အလင်းပြန်စေရန်)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      metalness: 0.72,
      roughness: 0.25
    });

    // အနက်ရောင် အစိတ်အပိုင်းများ (Chassis, Spoiler, Diffuser)
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x16161a,
      metalness: 0.5,
      roughness: 0.6
    });

    // ကားမှန် (Tinted Glass)
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0a0d14,
      metalness: 0.9,
      roughness: 0.1
    });

    // တာယာနှင့် အလွိုင်းဂွေ
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd0d4dc, metalness: 0.85, roughness: 0.2 });

    // 1. အောက်ခံ ကိုယ်ထည် (Chassis Base)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.35, 4.4), darkMat);
    chassis.position.y = 0.48;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    car.add(chassis);

    // 2. ပင်မ ကားကိုယ်ထည် (Lower Body / Hood / Trunk)
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.52, 4.35), bodyMat);
    mainBody.position.y = 0.78;
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    car.add(mainBody);

    // 3. ခေါင်မိုးနှင့် အခန်း (Cabin / Roof)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.52, 2.05), bodyMat);
    cabin.position.set(0, 1.24, 0.22);
    cabin.castShadow = true;
    car.add(cabin);

    // 4. ရှေ့မှန်နှင့် နောက်မှန် (Sloped Windshields)
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 0.1), glassMat);
    frontGlass.position.set(0, 1.21, -0.82);
    frontGlass.rotation.x = 0.38;
    car.add(frontGlass);

    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.48, 0.1), glassMat);
    rearGlass.position.set(0, 1.21, 1.25);
    rearGlass.rotation.x = -0.45;
    car.add(rearGlass);

    // ဘေးမှန်များ (Side Windows)
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.69, 0.36, 1.68), glassMat);
    sideGlass.position.set(0, 1.22, 0.22);
    car.add(sideGlass);

    // 5. ကစားသူကားအတွက် နောက်ဘက် Spoiler
    if (isPlayer) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 0.42), darkMat);
      wing.position.set(0, 1.32, 1.98);
      wing.castShadow = true;
      car.add(wing);

      [-0.65, 0.65].forEach((x) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.25), darkMat);
        strut.position.set(x, 1.16, 1.98);
        car.add(strut);
      });
    }

    // 6. ရှေ့မီးကြီးများ (Headlights)
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff3d1 });
    [-0.68, 0.68].forEach((x) => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.08), headlightMat);
      lamp.position.set(x, 0.82, -2.18);
      car.add(lamp);
    });

    // 7. နောက်မီးများ (Taillights / Brake Lights)
    const tailMat = new THREE.MeshStandardMaterial({
      color: 0xff1e2d,
      emissive: 0xff1111,
      emissiveIntensity: 1.2,
      roughness: 0.2
    });
    const taillights = [];
    [-0.68, 0.68].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.08), tailMat);
      tail.position.set(x, 0.85, 2.18);
      car.add(tail);
      taillights.push(tail);
    });

    // 8. ဘီး ၄ ဘီးနှင့် အလွိုင်းဂွေ (Wheels)
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 18);
    wheelGeo.rotateZ(Math.PI / 2);

    const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.32, 12);
    rimGeo.rotateZ(Math.PI / 2);

    const wheelCoords = [
      [-1.02, 0.38, -1.32], // ရှေ့ဘယ်
      [1.02, 0.38, -1.32],  // ရှေ့ညာ
      [-1.02, 0.38, 1.32],  // နောက်ဘယ်
      [1.02, 0.38, 1.32]    // နောက်ညာ
    ];

    const wheels = [];
    wheelCoords.forEach(([x, y, z]) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(x, y, z);

      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheelGroup.add(rim);

      car.add(wheelGroup);
      wheels.push(wheelGroup);
    });

    car.userData = { wheels, taillights, tailMat };
    return car;
  }
};

// ကစားသူ၏ ကားထိန်းချုပ်မှုနှင့် Physics
const PlayerCar = {
  mesh: null,
  currentLane: 1, // 0: ဘယ်, 1: အလယ်, 2: ညာ
  targetX: 0,
  x: 0,
  speed: 22,
  minSpeed: 12,
  maxSpeed: 58,
  baseCruiseSpeed: 28,

  init() {
    this.mesh = CarSystem.createCarMesh(0xd90429, true); // အနီရောင် Sports Car
    this.reset();
    GameScene.scene.add(this.mesh);
  },

  reset() {
    this.currentLane = 1;
    this.targetX = GameScene.lanePositions[1];
    this.x = this.targetX;
    this.speed = 24;
    this.mesh.position.set(this.x, 0, 2.2);
    this.mesh.rotation.set(0, 0, 0);
  },

  moveLeft() {
    if (this.currentLane > 0) {
      this.currentLane--;
      this.targetX = GameScene.lanePositions[this.currentLane];
    }
  },

  moveRight() {
    if (this.currentLane < 2) {
      this.currentLane++;
      this.targetX = GameScene.lanePositions[this.currentLane];
    }
  },

  update(dt, isGas, isBrake) {
    // အရှိန်အတိုးအလျှော့ (Gas / Brake)
    if (isGas) {
      this.speed = Math.min(this.maxSpeed, this.speed + 26 * dt);
    } else if (isBrake) {
      this.speed = Math.max(this.minSpeed, this.speed - 34 * dt);
    } else {
      // ခလုတ်မနှိပ်ထားရင် ပုံမှန်အရှိန်ဆီ ပြန်လာမယ်
      this.speed += (this.baseCruiseSpeed - this.speed) * 1.4 * dt;
    }

    // ဘေးသို့ ချောမွေ့စွာ ကွေ့ခြင်း (Smooth Steering)
    const dx = this.targetX - this.x;
    this.x += dx * 10 * dt;
    this.mesh.position.x = this.x;

    // ကွေ့တဲ့အခါ ကားကိုယ်ထည် စောင်းသွားခြင်း (Body Roll & Yaw)
    this.mesh.rotation.z = THREE.MathUtils.clamp(-dx * 0.08, -0.14, 0.14);
    this.mesh.rotation.y = THREE.MathUtils.clamp(-dx * 0.12, -0.22, 0.22);

    // ဘီးများ အရှိန်အတိုင်း လည်ခြင်း
    for (const w of this.mesh.userData.wheels) {
      w.rotation.x -= this.speed * dt * 0.85;
    }

    // ဘရိတ်အုပ်ရင် နောက်မီး ပိုတောက်လာခြင်း
    this.mesh.userData.tailMat.emissiveIntensity = isBrake ? 4.5 : 1.2;
  }
};
