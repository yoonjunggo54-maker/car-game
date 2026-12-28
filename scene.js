// ==========================================
// အပိုင်း ၂: 3D ကမ္ဘာ၊ နေဝင်ဆည်းဆာ အလင်းနှင့် လမ်းမ
// ==========================================

const GameScene = {
  scene: null,
  camera: null,
  renderer: null,
  roadTexture: null,
  envObjects: [],
  roadLength: 220,
  roadWidth: 12,
  lanePositions: [-3.6, 0, 3.6], // လမ်းကြောင်း ၃ ခု (ဘယ်၊ အလယ်၊ ညာ)

  init() {
    const container = document.getElementById('game-container');

    // 1. Scene & Sunset Atmospheric Fog (အဝေးက အခိုးအငွေ့)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1f1428);
    this.scene.fog = new THREE.FogExp2(0x4a2235, 0.011);

    // 2. Camera (ဖုန်း 9:16 screen နဲ့ လိုက်ဖက်မယ့် မြင်ကွင်း)
    this.camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.1,
      300
    );
    this.camera.position.set(0, 4.2, 8.8);
    this.camera.lookAt(0, 1.4, -15);

    // 3. Renderer (Shadows & Realistic Tone Mapping)
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // 4. Components များ တည်ဆောက်ခြင်း
    this.setupLights();
    this.setupSunsetSky();
    this.setupRoad();
    this.setupEnvironment();

    window.addEventListener('resize', () => this.onResize());
  },

  setupLights() {
    // ကောင်းကင်နှင့် မြေပြင် အလင်းပြန်မှု
    const hemiLight = new THREE.HemisphereLight(0xff9e6d, 0x261c2c, 0.9);
    this.scene.add(hemiLight);

    // နေဝင်ဆည်းဆာ နေရောင်ခြည် (အရိပ်ထွက်စေမည့် အဓိကမီး)
    const sunLight = new THREE.DirectionalLight(0xff7b47, 2.2);
    sunLight.position.set(18, 12, -45);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 120;
    sunLight.shadow.camera.left = -20;
    sunLight.shadow.camera.right = 20;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    this.scene.add(sunLight);

    // ကားနောက်ဘက်ကို မြင်သာစေရန် အနည်းငယ်ထိုးထားသော Rim Light
    const fillLight = new THREE.DirectionalLight(0x6e85ff, 0.45);
    fillLight.position.set(-10, 6, 15);
    this.scene.add(fillLight);
  },

  setupSunsetSky() {
    // Canvas နဲ့ Gradient Sunset SkyDome ဖန်တီးခြင်း
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#120d26');  // အပေါ်ပိုင်း ညခရမ်းရင့်
    grad.addColorStop(0.32, '#3d1e4f'); // ခရမ်းရောင်
    grad.addColorStop(0.55, '#a83c59'); // ပန်းနီရောင်
    grad.addColorStop(0.75, '#e86a4a'); // လိမ္မော်ရောင်
    grad.addColorStop(0.92, '#ffb86c'); // နေဝင်ရွှေဝါရောင်
    grad.addColorStop(1.0, '#2a1829');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const skyTex = new THREE.CanvasTexture(canvas);
    const skyGeo = new THREE.SphereGeometry(220, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    const sky = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(sky);

    // အဝေးမှ နေလုံးကြီး
    const sunGeo = new THREE.CircleGeometry(18, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffc178, fog: false });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(16, 16, -180);
    this.scene.add(sunMesh);
  },

  createAsphaltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // အခြေခံ ကတ္တရာအရောင်
    ctx.fillStyle = '#242429';
    ctx.fillRect(0, 0, 512, 512);

    // ကတ္တရာကျောက်စရစ်သား (Noise grain)
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const shade = 25 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // လမ်းဘေး အဖြူရောင် အစွန်းမျဉ်းများ
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(14, 0, 10, 512);
    ctx.fillRect(488, 0, 10, 512);

    // လမ်းလယ် ပြတ်တောင်းမျဉ်းများ (၃ လမ်းစာ)
    ctx.fillStyle = 'rgba(255, 215, 130, 0.85)';
    for (let y = 0; y < 512; y += 128) {
      ctx.fillRect(172, y + 16, 8, 64);
      ctx.fillRect(332, y + 16, 8, 64);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 14);
    texture.anisotropy = 4;
    return texture;
  },

  setupRoad() {
    this.roadTexture = this.createAsphaltTexture();

    // ကတ္တရာလမ်းမကြီး
    const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.roadLength);
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.roadTexture,
      roughness: 0.78,
      metalness: 0.15
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -this.roadLength / 2 + 25;
    road.receiveShadow = true;
    this.scene.add(road);

    // လမ်းဘေး မြေပြင် (မြက်/သဲညိုရောင်)
    const groundGeo = new THREE.PlaneGeometry(240, this.roadLength);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1b141a,
      roughness: 0.95,
      metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.position.z = -this.roadLength / 2 + 25;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // လမ်းဘေး သံဘောင်အကာအရံ (Guardrails)
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x9aa0a6,
      metalness: 0.7,
      roughness: 0.35
    });
    [-this.roadWidth / 2 - 0.35, this.roadWidth / 2 + 0.35].forEach((x) => {
      const railGeo = new THREE.BoxGeometry(0.18, 0.55, this.roadLength);
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(x, 0.55, -this.roadLength / 2 + 25);
      rail.castShadow = true;
      this.scene.add(rail);
    });
  },

  setupEnvironment() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c2f36, metalness: 0.8, roughness: 0.3 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd28a });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4e5259, metalness: 0.6, roughness: 0.5 });

    // လမ်းဘေး မီးတိုင်များနှင့် တိုင်များကို အစီအရီ ချထားခြင်း
    for (let z = 10; z > -this.roadLength + 30; z -= 22) {
      const group = new THREE.Group();
      group.position.z = z;

      [-1, 1].forEach((side) => {
        const xBase = side * (this.roadWidth / 2 + 0.9);

        // မီးတိုင်
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.5, 8), poleMat);
        pole.position.set(xBase, 3.25, 0);
        pole.castShadow = true;
        group.add(pole);

        // မီးလက်တံ
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleMat);
        arm.position.set(xBase - side * 0.65, 6.4, 0);
        group.add(arm);

        // မီးသီးအလင်း
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.2), lampMat);
        bulb.position.set(xBase - side * 1.15, 6.32, 0);
        group.add(bulb);

        // Guardrail အောက်ခံတိုင်
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), postMat);
        post.position.set(side * (this.roadWidth / 2 + 0.4), 0.42, 0);
        group.add(post);
      });

      this.scene.add(group);
      this.envObjects.push(group);
    }
  },

  update(speed, dt) {
    // ကတ္တရာလမ်းမ Texture ကို နောက်သို့ ရွေ့လျားစေခြင်း
    if (this.roadTexture) {
      this.roadTexture.offset.y -= speed * dt * 0.064;
    }

    // မီးတိုင်များကို ကားအရှိန်အတိုင်း နောက်သို့ ရွေ့လျားစေခြင်း
    for (const obj of this.envObjects) {
      obj.position.z += speed * dt;
      if (obj.position.z > 20) {
        obj.position.z -= (this.envObjects.length * 22);
      }
    }
  },

  render() {
    this.renderer.render(this.scene, this.camera);
  },

  onResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
};
