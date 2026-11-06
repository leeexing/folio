import {
  PerspectiveCamera,
  Scene,
  Color,
  BoxGeometry,
  MeshStandardMaterial,
  Mesh,
  TextureLoader,
  WebGLRenderer,
  AmbientLight,
  DirectionalLight,
  PointLight,
  HemisphereLight,
  SpotLight,
  PlaneGeometry,
  MeshBasicMaterial,
} from 'three';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'



class World {
  constructor(container) {
    this.container = container;
  }
  init() {
    this.timer = new THREE.Timer();

    this.createScene();
    this.createRenderer();
    this.createCamera();
    this.createLight();
    // this.createGround();
    this.loadModel();
    this.createControls();
    this.animate();
    // this.resize();

    // this.createCube();
    // this.camera.lookAt(this.cube.position)
    this.renderer.setAnimationLoop(this.animate.bind(this));
    window.addEventListener('resize', this.resize.bind(this));
  }
  createScene() {
    this.scene = new Scene();
    this.scene.background = new Color( 0xa0a0a0 );
    this.scene.fog = new THREE.Fog( 0xa0a0a0, 10, 50 )
    // this.scene.background = new Color('#071322');
    // this.scene.fog = new THREE.FogExp2('#071322', 0.0019)
  }
  createCamera() {
    const { width, height } = this.container.getBoundingClientRect();
    this.camera = new PerspectiveCamera(75, width / height, 0.1, 1000);
    // this.camera = new PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    // this.camera.position.z = 5;
    // this.camera.position.set(0, 0, 5)
    this.camera.position.set( 1, 2, - 3 );
    this.camera.lookAt( 0, 1, 0 );
    this.scene.add(this.camera);
  }
  createRenderer() {
    this.renderer = new WebGLRenderer({
      antialias: true, // 开启抗锯齿，让边缘更平滑
      alpha: false, // 画布不需要透明背景，通常性能略好
      preserveDrawingBuffer: true, // 保留已绘制画面，支持后续导出 PNG 截图；代价是可能增加显存与渲染开销
      powerPreference: 'high-performance' // 建议浏览器优先使用独立显卡/高性能 GPU
    });
    const { width, height } = this.container.getBoundingClientRect();
    this.renderer.setSize(width, height);
    this.renderer.physicallyCorrectLights = true;
    this.container.appendChild(this.renderer.domElement);
  }
  createCube() {
    let geometry = new BoxGeometry(3, 3, 3);
    // this.material = new MeshBasicMaterial({ color: 0xff0000 }); // 最基本的材料。它根本不会对灯光做出反应，并且网格的整个表面都用单一颜色着色
    let material = new MeshStandardMaterial({ color: 0xffff00 }); // 标准的材料。它会根据环境光和方向光进行光照计算，同时也会根据材质的反射率和粗糙度进行着色
    material.roughness = 0.4;
    material.metalness = 0.2;
    // this.material.aoMap = new TextureLoader().load('assets/ao.jpg');
    // this.material.aoMapIntensity = 0.5;
    const modelUrl = new URL('..//3d/texture/decal.png', import.meta.url).href
    material.map = new TextureLoader().load(modelUrl);

    this.cube = new Mesh(geometry, material);
    this.cube.position.set(0, 0, 0);
    this.cube.rotation.set(0.5, 1, 0.8);
    console.log("🚀 ~ World ~ createCube ~ cube:", this.cube)

    this.scene.add(this.cube);
  }
  createLight() {
    // let light = new AmbientLight(0xffffff, 0.5);
    // let light = new THREE.HemisphereLight(0x98c9ff, 0x152b47, 2.1) // 模拟天空/地面环境光，避免暗面全黑
    const hemiLight  = new THREE.HemisphereLight( 0xffffff, 0x8d8d8d, 3 )
    hemiLight.position.set( 0, 20, 0 );
    this.scene.add(hemiLight);
    // 类似太阳光
    // this.light = new DirectionalLight(0xffffff, 1);
    // this.light.position.set(1, 1, 1);
    // 类似灯泡光
    // this.light = new PointLight(0xffffff, 1);
    // this.light.position.set(0, 0, 0);
    // this.light.intensity = 1;
    // 类似聚光灯
    // this.light = new PointLight(0xffffff, 1);
    // this.light.position.set(0, 0, 0);
    // this.light.intensity = 1;
    // this.light = new SpotLight(0xffffff, 1);
    // this.light.position.set(0, 0, 0);
    // this.light.intensity = 1;

    const dirLight = new THREE.DirectionalLight( 0xffffff, 3 );
    dirLight.position.set( - 3, 10, - 10 );
    dirLight.castShadow = true;
    dirLight.shadow.camera.top = 2;
    dirLight.shadow.camera.bottom = - 2;
    dirLight.shadow.camera.left = - 2;
    dirLight.shadow.camera.right = 2;
    dirLight.shadow.camera.near = 0.1;
    dirLight.shadow.camera.far = 40;
    this.scene.add( dirLight );
  }
  createGround() {
    const geometry = new PlaneGeometry(100, 100);
    const material = new MeshBasicMaterial({ color: 0xcbcbcb, depthWrite: false });
    const ground = new Mesh(geometry, material);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }
  createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    // this.controls.target.set(1, 2, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = .08;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 30;
    this.controls.maxPolarAngle = Math.PI * .49;
    this.controls.autoRotateSpeed = .6;
  }
  resize() {
    const { width, height } = this.container.getBoundingClientRect();
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  animate() {
    this.timer.update();
    const delta = this.timer.getDelta();
    this.mixer?.update(delta);
    this.controls.update();
    this.render();
    // requestAnimationFrame(this.animate.bind(this));
  }
  loadModel() {
    const modelUrl = new URL('../3d/models/Soldier.glb', import.meta.url).href
    const loader = new GLTFLoader();
    loader.load(modelUrl, (gltf) => {
      const model = gltf.scene
      console.log("🚀 ~ World ~ loadModel ~ model:", model)
      const bounds = new THREE.Box3().setFromObject(model) // 创建一个三维包围盒，并根据模型及其子对象的范围计算包围盒边界
      const center = bounds.getCenter(new THREE.Vector3()) // 计算包围盒中心点，结果写入一个新的三维向量
      const size = bounds.getSize(new THREE.Vector3()) // 计算包围盒的宽、高、深，结果写入一个新的三维向量
      model.position.sub(center) // 将模型位置减去包围盒中心点，使模型中心移到场景原点附近

      this.scene.add(model);

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
        }
      })

      const skeleton = new THREE.SkeletonHelper(model)
      // skeleton.visible = false;
      this.scene.add(skeleton)

      const animations = gltf.animations
      console.log("🚀 ~ World ~ loadModel ~ animations:", animations)
      this.mixer = new THREE.AnimationMixer(model)
      animations.forEach((animation) => this.mixer?.clipAction(animation).play())
      // this.mixer.setTime(1)

      const idleAnimation = this.mixer?.clipAction(animations[0])
      this.setWeight(idleAnimation, 0)

      const walkAnimation = this.mixer?.clipAction(animations[3])
      this.setWeight(walkAnimation, 0)

      const runAnimation = this.mixer?.clipAction(animations[1])
      this.setWeight(runAnimation, 2)
    });
  }
  setWeight(action, weight) {
    action.enabled = true
    action.setEffectiveTimeScale(1)
    action.setEffectiveWeight(weight)
  }
}

export { World };