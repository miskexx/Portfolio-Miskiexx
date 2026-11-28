// ===== Hero: 3D nápis Portfolio (port.glb) =====

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.querySelector(".logo-3d");
const orbit = document.querySelector(".orbit");

// Kolik šířky orbitu má nápis zabírat (0.62 = 62 %)
const LOGO_WIDTH = 0.62;
const LOGO_WIDTH_MOBILE = 0.74;   // na telefonu je nápis o něco větší

// Jak moc se nápis naklání za myší (0 = vůbec, 0.35 = původní hodnota)
const MOUSE_TILT_Y = 0.08;   // doleva / doprava
const MOUSE_TILT_X = 0.04;   // nahoru / dolů

// Natočení modelu ve stupních (osa X: dopředu/dozadu, Y: doleva/doprava, Z: ve směru čtení)
// Když model vidíš ze strany, zkus X = -90. Kdyby byl vzhůru nohama, dej X = 90.
const MODEL_ROTATION = { x: 90, y: 0, z: 0 };

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


// ----- scéna, kamera, renderer -----

let renderer;

try {
  renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
} catch (error) {
  canvas.classList.add("missing");   // prohlížeč nepodporuje WebGL -> zástupný text
  throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);


// ----- světlo: prostředí pro lesk + jedno světlo navíc -----

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const light = new THREE.DirectionalLight(0xffffff,0.01);
light.position.set(2, 3, 4);
scene.add(light);


// ----- načtení modelu -----

const pivot = new THREE.Group();   // kolem tohoto středu se nápis naklání
scene.add(pivot);

let modelSize = new THREE.Vector3(1, 1, 1);

new GLTFLoader().load(
  "port.glb",
  function (gltf) {
    const model = gltf.scene;

    model.rotation.set(
      THREE.MathUtils.degToRad(MODEL_ROTATION.x),
      THREE.MathUtils.degToRad(MODEL_ROTATION.y),
      THREE.MathUtils.degToRad(MODEL_ROTATION.z)
    );
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);

    modelSize = box.getSize(new THREE.Vector3());
    model.position.sub(box.getCenter(new THREE.Vector3()));   // vycentrování

    pivot.add(model);
    fitCamera();
  },
  undefined,
  function () {
    canvas.classList.add("missing");   // port.glb nenalezeno -> zástupný text
  }
);


// ----- velikost: kamera se přizpůsobí, aby se nápis vešel -----

function fitCamera() {
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const logoWidth = window.innerWidth <= 760 ? LOGO_WIDTH_MOBILE : LOGO_WIDTH;

  const distanceByWidth = modelSize.x / (logoWidth * 2 * tan * camera.aspect);
  const distanceByHeight = modelSize.y / (0.9 * 2 * tan);

  camera.position.set(0, 0, Math.max(distanceByWidth, distanceByHeight) + modelSize.z / 2);
  camera.updateProjectionMatrix();
}

function resize() {
  const width = orbit.clientWidth;
  const height = orbit.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  fitCamera();
}

new ResizeObserver(resize).observe(orbit);
resize();


// ----- pohyb: nápis se jemně naklání za myší -----

const mouse = { x: 0, y: 0 };

window.addEventListener("pointermove", function (event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (event.clientY / window.innerHeight) * 2 - 1;
});

// Nevykreslujeme, když hero není vidět
let heroVisible = true;
new IntersectionObserver(function (entries) {
  heroVisible = entries[0].isIntersecting;
}).observe(orbit);

function animate(time) {
  requestAnimationFrame(animate);
  if (!heroVisible) return;

  const idle = reducedMotion ? 0 : Math.sin(time / 1500) * 0.12;

  pivot.rotation.y += (mouse.x * MOUSE_TILT_Y + idle - pivot.rotation.y) * 0.06;
  pivot.rotation.x += (mouse.y * MOUSE_TILT_X - pivot.rotation.x) * 0.06;

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);