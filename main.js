import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const viewer = document.querySelector("#viewer");
const canvas = document.querySelector("#panorama");
const loading = document.querySelector("#loading");
const error = document.querySelector("#error");
const fullscreenButton = document.querySelector("#fullscreen");

const startOverlay = document.createElement("section");
startOverlay.className = "start-overlay";
startOverlay.innerHTML = `
  <img class="start-home-image" src="./image/%E9%A6%96%E9%A1%B5.png" alt="废弃回廊" />
  <img class="start-logo" src="./image/logo.png" alt="Logo" />
  <button class="start-explore-button" type="button" aria-label="开始探索">
    <span>开始探索</span>
  </button>
`;
viewer.append(startOverlay);

const startExploreButton = startOverlay.querySelector(".start-explore-button");

const lightningOverlay = document.createElement("div");
lightningOverlay.className = "lightning-overlay";
viewer.append(lightningOverlay);

const corridorRunOverlay = document.createElement("div");
corridorRunOverlay.className = "corridor-run-overlay";
viewer.append(corridorRunOverlay);

const sceneFadeOverlay = document.createElement("div");
sceneFadeOverlay.className = "scene-fade-overlay";
viewer.append(sceneFadeOverlay);

const flashlightBeamOverlay = document.createElement("div");
flashlightBeamOverlay.className = "flashlight-beam-overlay";
viewer.append(flashlightBeamOverlay);

const bookOverlay = document.createElement("section");
bookOverlay.className = "book-overlay";
bookOverlay.hidden = true;
bookOverlay.innerHTML = `
  <div class="book-stage" role="dialog" aria-label="书本线索">
    <button class="book-close" type="button" aria-label="关闭">X</button>
    <div class="book">
      <canvas class="book-canvas" aria-label="书本翻页动画"></canvas>
    </div>
  </div>
`;
viewer.append(bookOverlay);

const bookElement = bookOverlay.querySelector(".book");
const bookCanvas = bookOverlay.querySelector(".book-canvas");
const bookCloseButton = bookOverlay.querySelector(".book-close");

const collectOverlay = document.createElement("section");
collectOverlay.className = "collect-overlay";
collectOverlay.hidden = true;
collectOverlay.innerHTML = `
  <div class="collect-panel" role="dialog" aria-label="收集钥匙">
    <img class="collect-preview" src="./image/钥匙.png" alt="钥匙" />
    <div class="collect-title">发现钥匙</div>
    <div class="collect-actions">
      <button class="collect-button collect-confirm" type="button">收集</button>
      <button class="collect-button collect-cancel" type="button">取消</button>
    </div>
  </div>
`;
viewer.append(collectOverlay);

const inventory = document.createElement("aside");
inventory.className = "inventory";
inventory.hidden = true;
inventory.innerHTML = `
  <div class="inventory-slot" aria-label="已收集钥匙">
    <img src="./image/钥匙.png" alt="钥匙" />
  </div>
`;
viewer.append(inventory);

const collectConfirmButton = collectOverlay.querySelector(".collect-confirm");
const collectCancelButton = collectOverlay.querySelector(".collect-cancel");

const doorPrompt = document.createElement("div");
doorPrompt.className = "door-prompt";
doorPrompt.hidden = true;
doorPrompt.textContent = "收集钥匙，才能打开大门";
viewer.append(doorPrompt);

const sceneOneHintOverlay = document.createElement("section");
sceneOneHintOverlay.className = "scene-one-hint scene-two-hint";
sceneOneHintOverlay.hidden = true;
sceneOneHintOverlay.innerHTML = `
  <div class="scene-two-hint-panel" role="dialog" aria-label="系统提示">
    <div class="scene-one-hint-text scene-two-hint-text"></div>
    <button class="scene-one-hint-close scene-two-hint-close" type="button" aria-label="关闭">X</button>
  </div>
`;
viewer.append(sceneOneHintOverlay);

const sceneOneHintText = sceneOneHintOverlay.querySelector(".scene-one-hint-text");
const sceneOneHintCloseButton = sceneOneHintOverlay.querySelector(".scene-one-hint-close");

const sceneTwoHintOverlay = document.createElement("section");
sceneTwoHintOverlay.className = "scene-two-hint";
sceneTwoHintOverlay.hidden = true;
sceneTwoHintOverlay.innerHTML = `
  <div class="scene-two-hint-panel" role="dialog" aria-label="系统提示">
    <div class="scene-two-hint-text"></div>
    <button class="scene-two-hint-close" type="button" aria-label="关闭">X</button>
  </div>
`;
viewer.append(sceneTwoHintOverlay);

const sceneTwoHintText = sceneTwoHintOverlay.querySelector(".scene-two-hint-text");
const sceneTwoHintCloseButton = sceneTwoHintOverlay.querySelector(".scene-two-hint-close");

const sceneThreeHintOverlay = document.createElement("section");
sceneThreeHintOverlay.className = "scene-three-hint scene-two-hint";
sceneThreeHintOverlay.hidden = true;
sceneThreeHintOverlay.innerHTML = `
  <div class="scene-two-hint-panel" role="dialog" aria-label="系统提示">
    <div class="scene-three-hint-text scene-two-hint-text"></div>
    <button class="scene-three-hint-close scene-two-hint-close" type="button" aria-label="关闭">X</button>
  </div>
`;
viewer.append(sceneThreeHintOverlay);

const sceneThreeHintText = sceneThreeHintOverlay.querySelector(".scene-three-hint-text");
const sceneThreeHintCloseButton = sceneThreeHintOverlay.querySelector(".scene-three-hint-close");

const finalExitHintOverlay = document.createElement("section");
finalExitHintOverlay.className = "final-exit-hint scene-two-hint";
finalExitHintOverlay.hidden = true;
finalExitHintOverlay.innerHTML = `
  <div class="scene-two-hint-panel" role="dialog" aria-label="系统提示">
    <div class="final-exit-hint-text scene-two-hint-text"></div>
  </div>
`;
viewer.append(finalExitHintOverlay);

const finalExitHintText = finalExitHintOverlay.querySelector(".final-exit-hint-text");

const clockOverlay = document.createElement("section");
clockOverlay.className = "clock-overlay";
clockOverlay.hidden = true;
clockOverlay.innerHTML = `
  <div class="clock-panel" role="dialog" aria-label="闹钟线索">
    <button class="clock-close" type="button" aria-label="关闭">X</button>
    <img class="clock-image" src="./image/闹钟.png" alt="闹钟" />
    <p class="clock-text">现在是晚上8点，每到这个夜深人静的时候，走廊就会出现窸窸窣窣的脚步声，不要在走廊逗留，赶快找到离开这里的线索，不然迎接你的将是无尽的黑夜和恐惧。</p>
  </div>
`;
viewer.append(clockOverlay);

const clockCloseButton = clockOverlay.querySelector(".clock-close");

const quizOverlay = document.createElement("section");
quizOverlay.className = "quiz-overlay";
quizOverlay.hidden = true;
quizOverlay.innerHTML = `
  <div class="quiz-panel" role="dialog" aria-label="答题环节">
    <div class="quiz-book">
      <img src="./image/book.png" alt="废校回廊" />
    </div>
    <div class="quiz-content">
      <div class="quiz-question">请问《废校回廊》这本书中涉及了几个场景？</div>
      <div class="quiz-options">
        <button class="quiz-option" type="button" data-answer="一个">A. 一个</button>
        <button class="quiz-option" type="button" data-answer="两个">B. 两个</button>
        <button class="quiz-option" type="button" data-answer="三个">C. 三个</button>
        <button class="quiz-option" type="button" data-answer="四个">D. 四个</button>
      </div>
      <div class="quiz-feedback" aria-live="polite"></div>
    </div>
  </div>
`;
viewer.append(quizOverlay);

const quizOptions = Array.from(quizOverlay.querySelectorAll(".quiz-option"));
const quizFeedback = quizOverlay.querySelector(".quiz-feedback");

const accessCardOverlay = document.createElement("section");
accessCardOverlay.className = "access-card-overlay";
accessCardOverlay.hidden = true;
const accessCardImageUrl = "./image/%E9%97%A8%E7%A6%81%E5%8D%A1.png";
accessCardOverlay.innerHTML = `
  <div class="access-card-panel" role="dialog" aria-label="获得门禁卡">
    <button class="access-card-close" type="button" aria-label="关闭">X</button>
    <img class="access-card-image" src="${accessCardImageUrl}" alt="门禁卡" />
    <p class="access-card-text">恭喜你回答正确，你将获得一张门禁卡，这是离开走廊前往教室办公室的关键，夜晚黑暗，办公室的灯都坏了，门口有一个手电筒，快拿上它帮助你照明吧！！</p>
  </div>
`;
viewer.append(accessCardOverlay);

inventory.insertAdjacentHTML(
  "beforeend",
  `
    <div class="inventory-slot access-card-inventory-slot" aria-label="已收集门禁卡" hidden>
      <img src="${accessCardImageUrl}" alt="门禁卡" />
    </div>
  `
);

const accessCardCloseButton = accessCardOverlay.querySelector(".access-card-close");
const accessCardInventorySlot = inventory.querySelector(".access-card-inventory-slot");

const flashlightCollectOverlay = document.createElement("section");
flashlightCollectOverlay.className = "flashlight-collect-overlay";
flashlightCollectOverlay.hidden = true;
flashlightCollectOverlay.innerHTML = `
  <div class="flashlight-collect-panel" role="dialog" aria-label="收集手电筒">
    <img class="flashlight-collect-image" src="./image/手电筒.png" alt="手电筒" />
    <div class="flashlight-collect-actions">
      <button class="flashlight-collect-button flashlight-confirm" type="button">收集</button>
      <button class="flashlight-collect-button flashlight-cancel" type="button">取消</button>
    </div>
  </div>
`;
viewer.append(flashlightCollectOverlay);

inventory.insertAdjacentHTML(
  "beforeend",
  `
    <div class="inventory-slot flashlight-inventory-slot" aria-label="已收集手电筒" hidden>
      <img src="./image/手电筒.png" alt="手电筒" />
    </div>
  `
);

const flashlightConfirmButton = flashlightCollectOverlay.querySelector(".flashlight-confirm");
const flashlightCancelButton = flashlightCollectOverlay.querySelector(".flashlight-cancel");
const flashlightInventorySlot = inventory.querySelector(".flashlight-inventory-slot");

const batteryCollectOverlay = document.createElement("section");
batteryCollectOverlay.className = "battery-collect-overlay flashlight-collect-overlay";
batteryCollectOverlay.hidden = true;
batteryCollectOverlay.innerHTML = `
  <div class="flashlight-collect-panel" role="dialog" aria-label="收集电池">
    <img class="flashlight-collect-image" src="./image/%E7%94%B5%E6%B1%A0.png" alt="电池" />
    <div class="flashlight-collect-actions">
      <button class="flashlight-collect-button battery-confirm" type="button">收集</button>
      <button class="flashlight-collect-button battery-cancel" type="button">取消</button>
    </div>
  </div>
`;
viewer.append(batteryCollectOverlay);

inventory.insertAdjacentHTML(
  "beforeend",
  `
    <div class="inventory-slot battery-inventory-slot" aria-label="已收集电池" hidden>
      <img src="./image/%E7%94%B5%E6%B1%A0.png" alt="电池" />
    </div>
  `
);

const batteryConfirmButton = batteryCollectOverlay.querySelector(".battery-confirm");
const batteryCancelButton = batteryCollectOverlay.querySelector(".battery-cancel");
const batteryInventorySlot = inventory.querySelector(".battery-inventory-slot");

const safeOverlay = document.createElement("section");
safeOverlay.className = "safe-overlay";
safeOverlay.hidden = true;
safeOverlay.innerHTML = `
  <div class="safe-panel" role="dialog" aria-label="保险箱密码锁">
    <p class="safe-clue">密码是三个场景中你看到的数字，按照出现顺序排列就是正确密码</p>
    <div class="safe-dials" aria-label="密码输入">
      <div class="safe-dial" data-index="0" role="spinbutton" aria-label="第一位密码" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">
        <button class="safe-dial-button safe-dial-up" type="button" aria-label="上一位">▲</button>
        <div class="safe-dial-window">
          <div class="safe-dial-strip"></div>
        </div>
        <button class="safe-dial-button safe-dial-down" type="button" aria-label="下一位">▼</button>
      </div>
      <div class="safe-dial" data-index="1" role="spinbutton" aria-label="第二位密码" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">
        <button class="safe-dial-button safe-dial-up" type="button" aria-label="上一位">▲</button>
        <div class="safe-dial-window">
          <div class="safe-dial-strip"></div>
        </div>
        <button class="safe-dial-button safe-dial-down" type="button" aria-label="下一位">▼</button>
      </div>
      <div class="safe-dial" data-index="2" role="spinbutton" aria-label="第三位密码" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">
        <button class="safe-dial-button safe-dial-up" type="button" aria-label="上一位">▲</button>
        <div class="safe-dial-window">
          <div class="safe-dial-strip"></div>
        </div>
        <button class="safe-dial-button safe-dial-down" type="button" aria-label="下一位">▼</button>
      </div>
    </div>
    <button class="safe-unlock-button" type="button">开锁</button>
    <div class="safe-feedback" aria-live="polite"></div>
  </div>
`;
viewer.append(safeOverlay);

const safeDials = Array.from(safeOverlay.querySelectorAll(".safe-dial"));
const safeUnlockButton = safeOverlay.querySelector(".safe-unlock-button");
const safeFeedback = safeOverlay.querySelector(".safe-feedback");

const finalSwitchOverlay = document.createElement("section");
finalSwitchOverlay.className = "final-switch-overlay";
finalSwitchOverlay.hidden = true;
finalSwitchOverlay.innerHTML = `
  <div class="final-switch-panel" role="dialog" aria-label="最后的开关">
    <p class="final-switch-text">恭喜你找到最后的开关，你的冒险之旅结束了，点击按钮即可开门离开！</p>
    <button class="final-switch-button" type="button" aria-label="点击开关">
      <span class="final-switch-red-button" aria-hidden="true"></span>
    </button>
  </div>
`;
viewer.append(finalSwitchOverlay);

const finalSwitchButton = finalSwitchOverlay.querySelector(".final-switch-button");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1100);
camera.position.set(-0.1, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const ambientLight = new THREE.AmbientLight(0xffffff, 1.25);
scene.add(ambientLight);
const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
keyLight.position.set(80, 140, 120);
scene.add(keyLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.enableZoom = false;
controls.rotateSpeed = -0.35;
controls.minDistance = 0.1;
controls.maxDistance = 0.1;
controls.autoRotate = false;
controls.target.set(0, 0, 0);

const geometry = new THREE.SphereGeometry(500, 96, 64);
geometry.scale(-1, 1, 1);

const textureLoader = new THREE.TextureLoader();
const objLoader = new OBJLoader();
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clickStart = new THREE.Vector2();

let paintPlane = null;
let hotspotPlane = null;
let deskHotspotPlane = null;
let drawerHotspotPlane = null;
let doorHotspotPlane = null;
let clockHotspotPlane = null;
let quizHotspotPlane = null;
let sceneTwoExitHotspotPlane = null;
let batteryHotspotPlane = null;
let safeHotspotPlane = null;
let officeDoorHotspotPlane = null;
let deskBookGroup = null;
let deskBookPlane = null;
let keyModelGroup = null;
let keyModelLoaded = false;
let keyModelLoading = false;
let keyCollectPanelOpen = false;
let keyCollected = false;
let flashlightModelGroup = null;
let flashlightModelLoaded = false;
let flashlightModelLoading = false;
let flashlightCollected = false;
let flashlightCollectPanelOpen = false;
let flashlightBeamEnabled = false;
let flashlightDarknessEnabled = false;
let batteryCollected = false;
let batteryCollectPanelOpen = false;
let accessCardCollected = false;
let panoramaMaterial = null;
let panoramaMesh = null;
let nextPanoramaMaterial = null;
let nextPanoramaMesh = null;
let panoramaSwitching = false;
let nextPanoramaLoading = false;
let panoramaSwitchStart = 0;
let sceneThreePanoramaMaterial = null;
let sceneThreePanoramaMesh = null;
let sceneThreePanoramaLoading = false;
let computerScreenHotspotPlane = null;
let computerScreenTextPlane = null;
let computerScreenTextRevealed = false;
let computerScreenBootFlashPlane = null;
let computerScreenBootActive = false;
let computerScreenBootStartedAt = 0;
let safeHintTimer = 0;
let safeHintShown = false;
let safeOverlayOpen = false;
let safeUnlocked = false;
let finalSwitchOverlayOpen = false;
let activeSafeDial = null;
let activeSafeDialStartY = 0;
let activeSafeDialStartValue = 0;
let safeDialAudioContext = null;
let switchBeepAudioContext = null;
let lastSafeDialTickAt = 0;
let corridorRunActive = false;
let corridorRunStart = 0;
let corridorRunStartFov = 75;
let corridorRunStartCameraPosition = new THREE.Vector3();
let corridorRunStartQuaternion = new THREE.Quaternion();
let corridorRunTargetQuaternion = new THREE.Quaternion();
let sceneThreeEntryQuaternion = new THREE.Quaternion();
let sceneThreeEntryCameraPosition = new THREE.Vector3();
let corridorRunCardSoundPlayed = false;
let sceneThreeNightApplied = false;
let gameStarted = false;
let sceneOnePanoramaReady = false;
let currentPanoramaIndex = 1;
let doorHotspotAvailable = false;
let redLightCore = null;
let redLightGlow = null;
let redLightSpills = [];
let sceneOneHintTimer = 0;
let sceneOneHintShown = false;
let sceneOneHotspotUnlocked = false;
let sceneTwoHintTimer = 0;
let sceneTwoHintShown = false;
let sceneThreeHintTimer = 0;
let sceneThreeHintShown = false;
let paintFlowEnabled = false;
let paintFlowStartedAt = 0;
let thunderStartedAt = 0;
let lightningActive = false;
let sceneHasStarted = false;
let deskBookAvailable = false;
let bookRenderer = null;
let bookScene = null;
let bookCamera = null;
let bookAnimationFrame = 0;
let bookAnimationStartedAt = 0;
let bookIsOpen = false;
let bookInitialized = false;
let bookPageObjects = [];
let bookTable = null;
let bookSpine = null;

const bookPages = [
  "./image/book/1.png",
  "./image/book/2.png",
  "./image/book/3.png",
  "./image/book/4.png",
  "./image/book/5.png"
];

const bookTextures = [];
const bookTiming = {
  turnDuration: 1.68,
  pause: 0.12
};
const pageWidth = 2.4;
const pageHeight = 3.35;
const pageWidthSegments = 68;
const pageHeightSegments = 12;
const pageThickness = 0.012;
const pageStackDrift = 0.012;
const bookTotalDuration = (bookPages.length - 1) * (bookTiming.turnDuration + bookTiming.pause) + 0.35;

bookPages.forEach((src) => {
  const image = new Image();
  image.src = src;
});

const rainAudio = new Audio("./assets/下雨声.mp3");
rainAudio.loop = true;
rainAudio.volume = 0.42;

const thunderAudio = new Audio("./assets/雷声.MP3");
thunderAudio.volume = 0.95;

const bookFlipAudio = new Audio("./assets/书本翻页.MP3");
bookFlipAudio.loop = false;
bookFlipAudio.volume = 0.65;

const doorAudio = new Audio("./assets/开门声.mp3");
doorAudio.loop = false;
doorAudio.volume = 0.85;

const officeDoorOpenAudio = new Audio("./assets/%E5%BC%80%E9%97%A8.mp3");
officeDoorOpenAudio.loop = false;
officeDoorOpenAudio.volume = 0.86;

const footstepAudio = new Audio("./assets/脚步声.mp3");
footstepAudio.loop = true;
footstepAudio.volume = 0.52;

const cardSwipeAudio = new Audio("./assets/%E5%88%B7%E5%8D%A1%E5%A3%B0.mp3");
cardSwipeAudio.loop = false;
cardSwipeAudio.volume = 0.9;

const officeAmbientAudio = new Audio("./assets/%E5%8A%9E%E5%85%AC%E5%AE%A4%E8%83%8C%E6%99%AF%E9%9F%B3%E6%95%88.mp3");
officeAmbientAudio.loop = true;
officeAmbientAudio.volume = 0.48;

const electricAudio = new Audio("./assets/%E7%94%B5%E6%B5%81%E5%A3%B0.mp3");
electricAudio.loop = false;
electricAudio.volume = 0.85;

const drawerOpenAudio = new Audio("./assets/%E6%8B%89%E5%BC%80%E6%8A%BD%E5%B1%89.mp3");
drawerOpenAudio.loop = false;
drawerOpenAudio.volume = 0.85;

const owlAudio = new Audio("./assets/%E7%8C%AB%E5%A4%B4%E9%B9%B0.MP3");
owlAudio.loop = false;
owlAudio.volume = 0.9;

const clockTickAudio = new Audio("./assets/%E7%94%B5%E5%AD%90%E9%92%9F%E8%A1%A8%E5%98%80%E5%97%92%E5%98%80%E5%97%92%E5%A3%B0.mp3");
clockTickAudio.loop = true;
clockTickAudio.volume = 0.8;

const collectItemAudio = new Audio("./assets/%E6%8D%A1%E4%B8%9C%E8%A5%BF.mp3");
collectItemAudio.loop = false;
collectItemAudio.volume = 0.85;

const safeOpenAudio = new Audio("./assets/%E6%89%93%E5%BC%80%E4%BF%9D%E9%99%A9%E6%9F%9C.mp3");
safeOpenAudio.loop = false;
safeOpenAudio.volume = 0.9;

const wrongAnswerAudio = new Audio("./assets/回答错误.mp3");
wrongAnswerAudio.loop = false;
wrongAnswerAudio.volume = 0.82;

const effectTiming = {
  revealDelay: 2.15,
  lightningDuration: 3.25
};

const blackboardOverlay = {
  distance: 465,
  width: 205,
  height: 82,
  offsetX: 15,
  offsetY: 18,
  rotationOffset: new THREE.Euler(0, 0, 0)
};

const sceneOneHint = {
  delay: 3000,
  text: "系统提示：不要害怕！看向你身后的黑板，一步一步寻找线索离开吧！！！"
};

const deskHotspot = {
  distance: 285,
  radius: 10,
  position: new THREE.Vector3(-111.11, -122.5, -228.05),
  rotation: new THREE.Euler(-Math.PI / 2, 0, 0.16)
};

const deskBookObject = {
  width: 44,
  height: 66,
  position: new THREE.Vector3(-111.11, -129.68, -228.05),
  rotation: new THREE.Euler(-Math.PI / 2, 0, 0.16),
  floatHeight: 2.6,
  floatRange: 1.15,
  floatSpeed: 1.15,
  tiltRange: 0.035
};

const drawerHotspot = {
  radius: 10,
  position: new THREE.Vector3(-273.85, -77.26, 14.34),
  rotation: new THREE.Euler(-1.75, 1.29, 1.76)
};

const doorHotspot = {
  radius: 12,
  position: new THREE.Vector3(-200.15, -3.12, -202.73),
  rotation: new THREE.Euler(-0.02, 0.78, 0.01)
};

const panoramaSwitch = {
  duration: 1.35,
  nextTexture: "./image/全景图2.bmp"
};

const sceneTwoRedLight = {
  position: new THREE.Vector3(-284.87, -2.2, -3.83),
  coreSize: 11,
  glowSize: 176,
  speed: 2.15,
  spillSize: 118
};

const clockHotspot = {
  radius: 10,
  position: new THREE.Vector3(110.73, 176.99, -193.88),
  rotation: new THREE.Euler(0.74, -0.4, 0.34)
};

const quizHotspot = {
  radius: 10,
  position: new THREE.Vector3(-202.8, 28.99, 198),
  rotation: new THREE.Euler(3, 0.79, -3.04)
};

const sceneTwoExitHotspot = {
  radius: 10,
  position: new THREE.Vector3(284.77, -5.71, -6.56),
  rotation: new THREE.Euler(-0.72, -1.54, -0.72)
};

const sceneThreeSwitch = {
  texture: "./image/%E5%85%A8%E6%99%AF%E5%9B%BE3.bmp",
  preloadMessage: "办公室场景正在加载",
  loadFailMessage: "办公室场景加载失败",
  duration: 4.35,
  turnEnd: 0.34,
  pushStart: 0.24,
  fadeOutStart: 0.56,
  fadeOutEnd: 0.72,
  switchAt: 0.72,
  fadeInEnd: 1.0,
  cardSoundAt: 0.7,
  startFov: 75,
  pushFov: 30,
  settleFov: 88,
  entryLookAt: new THREE.Vector3(-283.34, -14.7, 25.88),
  ambientIntensity: 0.12,
  directionalIntensity: 0.32,
  panoramaBrightness: 0.48
};

const computerScreenText = {
  texture: "./image/%E7%94%B5%E8%84%91%E5%B1%8F%E5%B9%95%E6%96%87%E5%AD%97.png",
  position: new THREE.Vector3(-283.5, -15.65, 23.47),
  rotation: new THREE.Euler(-2.55, 1.47, 2.56),
  width: 68,
  hotspotRadius: 8,
  bootDuration: 1.15,
  textRevealDelay: 0.78
};

const batteryHotspot = {
  radius: 10,
  position: new THREE.Vector3(-82.19, 47.65, -268.6),
  rotation: new THREE.Euler(0.18, 0.29, -0.05)
};

const sceneThreeHint = {
  delay: 2000,
  text: "系统提示：右手边第二个柜子里有电池，给手电筒装上照明吧！"
};

const safeHotspot = {
  radius: 10,
  position: new THREE.Vector3(250.39, -87.28, 104.2),
  rotation: new THREE.Euler(-2.44, -1.07, -2.51)
};

const officeDoorHotspot = {
  radius: 11,
  position: new THREE.Vector3(-242.89, 1.9, 148.9),
  rotation: new THREE.Euler(3.13, 1.02, -3.13)
};

const safeHint = {
  delay: 2000,
  text: "系统提示：别忘了你身后的保险箱！！！"
};

const sceneTwoHint = {
  delay: 3000,
  text: "系统提示：抬头看看时间，有你想知道的答案和线索！！！"
};

const keyObject = {
  path: "./models/key/Key2.obj",
  position: new THREE.Vector3(-273.85, -55.0, 14.34),
  rotation: new THREE.Euler(0.15, -0.9, 0.35),
  targetSize: 34,
  floatRange: 4.2,
  floatSpeed: 1.35,
  swingRange: 0.55,
  spinSpeed: 1.05
};

const flashlightObject = {
  path: "./models/flashlight/model/Flashlight.obj",
  texture: "./models/flashlight/materials/Diffuse.png",
  position: new THREE.Vector3(129.11, -182.47, 176.65),
  rotation: new THREE.Euler(-2.34, -0.47, -2.7),
  targetSize: 34,
  floatRange: 3.2,
  sideRange: 2.4,
  floatSpeed: 1.25,
  tiltRange: 0.12
};

const paintUniforms = {
  uPaintTexture: { value: null },
  uTime: { value: 0 },
  uFlowTime: { value: 0 },
  uFlowEnabled: { value: 0 },
  uReveal: { value: 0 }
};

const hotspotUniforms = {
  uTime: { value: 0 }
};

const computerScreenBootUniforms = {
  uTime: { value: 0 },
  uProgress: { value: 0 }
};

const paintMaterial = new THREE.ShaderMaterial({
  uniforms: paintUniforms,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;

    uniform sampler2D uPaintTexture;
    uniform float uTime;
    uniform float uFlowTime;
    uniform float uFlowEnabled;
    uniform float uReveal;

    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);

      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));

      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    void main() {
      vec4 basePaint = texture2D(uPaintTexture, vUv);
      float baseMask = basePaint.a;
      float edgeSource = max(0.0, texture2D(uPaintTexture, vUv + vec2(0.0, 0.018)).a - baseMask);

      float reveal = smoothstep(0.0, 0.9, uReveal);
      float cycle = fract(uFlowTime * 0.115);
      float breathe = 0.5 + 0.5 * sin(uTime * 1.45);
      float tailAlpha = 0.0;
      float sourceAlpha = 0.0;

      for (int i = 0; i < 22; i++) {
        float stepValue = float(i) / 21.0;
        float lookUp = 0.018 + stepValue * 0.36;
        float wobble = sin(vUv.y * 42.0 + stepValue * 8.0 + uTime * 1.25) * 0.006;
        wobble += (noise(vec2(vUv.x * 28.0 + stepValue * 3.0, uTime * 0.18)) - 0.5) * 0.008;

        vec2 sourceUv = vUv + vec2(wobble, lookUp);
        float src = texture2D(uPaintTexture, sourceUv).a;
        float below = texture2D(uPaintTexture, sourceUv - vec2(0.0, 0.016)).a;
        float bottomEdge = max(0.0, src - below);

        float columnSeed = noise(vec2(sourceUv.x * 58.0, 3.7));
        float thinStrand = smoothstep(0.48, 0.92, columnSeed);
        float wetPulse = 0.76 + 0.24 * sin((stepValue - cycle) * 6.28318);
        float fade = exp(-stepValue * 3.7);
        float taper = smoothstep(1.0, 0.08, stepValue);
        float streak = bottomEdge * thinStrand * fade * taper * wetPulse;

        sourceAlpha = max(sourceAlpha, src * fade * 0.22);
        tailAlpha = max(tailAlpha, streak);
      }

      float activeDrips = smoothstep(0.03, 0.18, edgeSource + tailAlpha);
      float lowerFade = smoothstep(0.0, 0.10, vUv.y);
      float mist = sourceAlpha * noise(vUv * vec2(130.0, 90.0) + vec2(uTime * 0.05, cycle * 8.0));
      mist *= 0.045 + 0.035 * breathe;
      tailAlpha = (tailAlpha * 1.55 + mist * activeDrips) * lowerFade;

      float wetNoise = noise(vUv * vec2(110.0, 85.0) + uTime * 0.05);
      vec3 darkRed = vec3(0.58, 0.015, 0.01);
      vec3 deepRed = vec3(0.24, 0.0, 0.0);
      vec3 highlightRed = vec3(0.92, 0.055, 0.025);
      vec3 wetBase = mix(deepRed, darkRed, 0.78 + wetNoise * 0.22);
      wetBase = mix(wetBase, highlightRed, smoothstep(0.72, 1.0, wetNoise) * 0.35);
      vec3 flowPaint = mix(deepRed, darkRed, 0.58 + wetNoise * 0.32);

      float wetSheen = 0.86 + wetNoise * 0.22 + breathe * 0.06;
      float alpha = clamp(baseMask * 1.22 + tailAlpha, 0.0, 1.0) * reveal;
      vec3 color = mix(flowPaint, wetBase, baseMask);
      color *= wetSheen;

      gl_FragColor = vec4(color, alpha);
    }
  `
});

const hotspotMaterial = new THREE.ShaderMaterial({
  uniforms: hotspotUniforms,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;

    uniform float uTime;
    varying vec2 vUv;

    void main() {
      vec2 p = vUv - 0.5;
      float dist = length(p);
      float pulse = 0.5 + 0.5 * sin(uTime * 3.0);
      float core = smoothstep(0.20, 0.0, dist);
      float ring = smoothstep(0.34, 0.28, dist) * smoothstep(0.20, 0.28, dist);
      float glow = smoothstep(0.50, 0.0, dist) * (0.22 + pulse * 0.38);
      float alpha = core * (0.35 + pulse * 0.45) + ring * (0.25 + pulse * 0.55) + glow;
      vec3 color = mix(vec3(0.55, 0.0, 0.0), vec3(1.0, 0.06, 0.025), pulse);

      gl_FragColor = vec4(color, alpha);
    }
  `
});

const computerScreenBootMaterial = new THREE.ShaderMaterial({
  uniforms: computerScreenBootUniforms,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  vertexShader: `
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;

    uniform float uTime;
    uniform float uProgress;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      float flash = exp(-uProgress * 8.0);
      float midBurst = smoothstep(0.28, 0.0, abs(uProgress - 0.18));
      float tail = smoothstep(1.0, 0.38, uProgress);
      float scan = smoothstep(0.035, 0.0, abs(vUv.y - (1.08 - uProgress * 1.45)));
      float scanLines = step(0.66, fract(vUv.y * 58.0 + uTime * 18.0)) * 0.18;
      float noise = hash(floor(vUv * vec2(80.0, 34.0) + uTime * 30.0));
      float edge = smoothstep(0.5, 0.18, length(vUv - 0.5));
      float horizontalTear = smoothstep(0.055, 0.0, abs(vUv.y - 0.5 - sin(uTime * 42.0) * 0.08));

      float alpha = (flash * 0.85 + midBurst * 0.75 + scan * 0.9 + horizontalTear * 0.28 + scanLines + noise * 0.16) * tail * edge;
      vec3 color = mix(vec3(0.68, 1.0, 0.92), vec3(1.0), flash + midBurst + scan);

      gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
    }
  `
});

function createPaintPlane(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  paintUniforms.uPaintTexture.value = texture;

  const paintGeometry = new THREE.PlaneGeometry(blackboardOverlay.width, blackboardOverlay.height, 1, 1);
  paintPlane = new THREE.Mesh(paintGeometry, paintMaterial);
  paintPlane.position.set(
    -blackboardOverlay.distance,
    blackboardOverlay.offsetY,
    blackboardOverlay.offsetX
  );
  paintPlane.rotation.set(0, Math.PI / 2, 0);
  paintPlane.rotation.x += blackboardOverlay.rotationOffset.x;
  paintPlane.rotation.y += blackboardOverlay.rotationOffset.y;
  paintPlane.rotation.z += blackboardOverlay.rotationOffset.z;
  paintPlane.renderOrder = 2;
  paintPlane.visible = false;

  scene.add(paintPlane);

  const hotspotGeometry = new THREE.CircleGeometry(13, 48);
  hotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  hotspotPlane.position.copy(paintPlane.position);
  hotspotPlane.position.y += 6;
  hotspotPlane.position.x += 2;
  hotspotPlane.position.z -= 0.35;
  hotspotPlane.rotation.copy(paintPlane.rotation);
  hotspotPlane.renderOrder = 3;
  hotspotPlane.visible = sceneOneHotspotUnlocked;

  scene.add(hotspotPlane);
  createDeskHotspot();
  createDrawerHotspot();
  createDoorHotspot();
  createSceneTwoRedLight();
  createClockHotspot();
  createQuizHotspot();
  createSceneTwoExitHotspot();
  createBatteryHotspot();
  createSafeHotspot();
  createOfficeDoorHotspot();
  createComputerScreenHotspot();
}

function createDeskHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(deskHotspot.radius, 48);
  deskHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  deskHotspotPlane.position.copy(deskHotspot.position);
  deskHotspotPlane.rotation.copy(deskHotspot.rotation);
  deskHotspotPlane.renderOrder = 5;
  deskHotspotPlane.visible = false;

  scene.add(deskHotspotPlane);

  textureLoader.load("./image/book.png", createDeskBookPlane);
}

function createDrawerHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(drawerHotspot.radius, 48);
  drawerHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  drawerHotspotPlane.position.copy(drawerHotspot.position);
  drawerHotspotPlane.rotation.copy(drawerHotspot.rotation);
  drawerHotspotPlane.renderOrder = 5;
  drawerHotspotPlane.visible = false;

  scene.add(drawerHotspotPlane);
}

function createDoorHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(doorHotspot.radius, 48);
  doorHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  doorHotspotPlane.position.copy(doorHotspot.position);
  doorHotspotPlane.rotation.copy(doorHotspot.rotation);
  doorHotspotPlane.renderOrder = 5;
  doorHotspotPlane.visible = false;

  scene.add(doorHotspotPlane);
}

function createClockHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(clockHotspot.radius, 48);
  clockHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  clockHotspotPlane.position.copy(clockHotspot.position);
  clockHotspotPlane.rotation.copy(clockHotspot.rotation);
  clockHotspotPlane.renderOrder = 5;
  clockHotspotPlane.visible = false;

  scene.add(clockHotspotPlane);
}

function createQuizHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(quizHotspot.radius, 48);
  quizHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  quizHotspotPlane.position.copy(quizHotspot.position);
  quizHotspotPlane.rotation.copy(quizHotspot.rotation);
  quizHotspotPlane.renderOrder = 5;
  quizHotspotPlane.visible = false;

  scene.add(quizHotspotPlane);
}

function createSceneTwoExitHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(sceneTwoExitHotspot.radius, 48);
  sceneTwoExitHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  sceneTwoExitHotspotPlane.position.copy(sceneTwoExitHotspot.position);
  sceneTwoExitHotspotPlane.rotation.copy(sceneTwoExitHotspot.rotation);
  sceneTwoExitHotspotPlane.renderOrder = 5;
  sceneTwoExitHotspotPlane.visible = false;

  scene.add(sceneTwoExitHotspotPlane);
}

function createBatteryHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(batteryHotspot.radius, 48);
  batteryHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  batteryHotspotPlane.position.copy(batteryHotspot.position);
  batteryHotspotPlane.rotation.copy(batteryHotspot.rotation);
  batteryHotspotPlane.renderOrder = 7;
  batteryHotspotPlane.visible = false;

  scene.add(batteryHotspotPlane);
}

function createSafeHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(safeHotspot.radius, 48);
  safeHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  safeHotspotPlane.position.copy(safeHotspot.position);
  safeHotspotPlane.rotation.copy(safeHotspot.rotation);
  safeHotspotPlane.renderOrder = 7;
  safeHotspotPlane.visible = false;

  scene.add(safeHotspotPlane);
}

function createOfficeDoorHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(officeDoorHotspot.radius, 48);
  officeDoorHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  officeDoorHotspotPlane.position.copy(officeDoorHotspot.position);
  officeDoorHotspotPlane.rotation.copy(officeDoorHotspot.rotation);
  officeDoorHotspotPlane.renderOrder = 7;
  officeDoorHotspotPlane.visible = false;

  scene.add(officeDoorHotspotPlane);
}

function createComputerScreenHotspot() {
  const hotspotGeometry = new THREE.CircleGeometry(computerScreenText.hotspotRadius, 48);
  computerScreenHotspotPlane = new THREE.Mesh(hotspotGeometry, hotspotMaterial);
  computerScreenHotspotPlane.position.copy(computerScreenText.position);
  computerScreenHotspotPlane.rotation.copy(computerScreenText.rotation);
  computerScreenHotspotPlane.renderOrder = 7;
  computerScreenHotspotPlane.visible = false;

  scene.add(computerScreenHotspotPlane);
}

function createComputerScreenTextPlane(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const aspect = texture.image.width / texture.image.height;
  const screenGeometry = new THREE.PlaneGeometry(computerScreenText.width, computerScreenText.width / aspect, 1, 1);
  const bootGeometry = new THREE.PlaneGeometry(computerScreenText.width * 1.03, (computerScreenText.width / aspect) * 1.03, 1, 1);
  const screenMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  computerScreenTextPlane = new THREE.Mesh(screenGeometry, screenMaterial);
  computerScreenTextPlane.position.copy(computerScreenText.position);
  computerScreenTextPlane.rotation.copy(computerScreenText.rotation);
  computerScreenTextPlane.renderOrder = 6;
  computerScreenTextPlane.visible = computerScreenTextRevealed;
  scene.add(computerScreenTextPlane);

  computerScreenBootFlashPlane = new THREE.Mesh(bootGeometry, computerScreenBootMaterial);
  computerScreenBootFlashPlane.position.copy(computerScreenText.position);
  computerScreenBootFlashPlane.rotation.copy(computerScreenText.rotation);
  computerScreenBootFlashPlane.renderOrder = 8;
  computerScreenBootFlashPlane.visible = false;
  scene.add(computerScreenBootFlashPlane);
}

function createRedLightSprite(size, opacity) {
  const canvasTexture = document.createElement("canvas");
  canvasTexture.width = 128;
  canvasTexture.height = 128;
  const context = canvasTexture.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 62);
  gradient.addColorStop(0.0, "rgba(255, 245, 230, 1)");
  gradient.addColorStop(0.12, "rgba(255, 45, 32, 0.95)");
  gradient.addColorStop(0.42, "rgba(255, 0, 0, 0.38)");
  gradient.addColorStop(1.0, "rgba(255, 0, 0, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvasTexture);
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({
    map: texture,
    color: 0xff1b12,
    transparent: true,
    opacity,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.copy(sceneTwoRedLight.position);
  sprite.scale.set(size, size, 1);
  sprite.renderOrder = 8;
  sprite.visible = false;

  scene.add(sprite);
  return sprite;
}

function createSceneTwoRedLight() {
  redLightGlow = createRedLightSprite(sceneTwoRedLight.glowSize, 0.0);
  redLightCore = createRedLightSprite(sceneTwoRedLight.coreSize, 0.0);
  redLightSpills = [
    createRedLightSprite(sceneTwoRedLight.spillSize, 0.0),
    createRedLightSprite(sceneTwoRedLight.spillSize * 0.92, 0.0),
    createRedLightSprite(sceneTwoRedLight.spillSize * 0.72, 0.0)
  ];
  redLightSpills[0].position.copy(sceneTwoRedLight.position).add(new THREE.Vector3(0, 16, -20));
  redLightSpills[1].position.copy(sceneTwoRedLight.position).add(new THREE.Vector3(0, -14, 18));
  redLightSpills[2].position.copy(sceneTwoRedLight.position).add(new THREE.Vector3(0, 4, 34));
}

function setSceneTwoRedLightVisible(visible) {
  if (redLightGlow) {
    redLightGlow.visible = visible;
  }
  if (redLightCore) {
    redLightCore.visible = visible;
  }
  redLightSpills.forEach((sprite) => {
    sprite.visible = visible;
  });
}

function updateSceneTwoRedLight(elapsed) {
  if (currentPanoramaIndex !== 2 || !redLightCore || !redLightGlow) {
    return;
  }

  const cycle = (elapsed * sceneTwoRedLight.speed) % 1.0;
  const firstFlash = smoothPulse(cycle, 0.08, 0.13);
  const secondFlash = smoothPulse(cycle, 0.27, 0.10);
  const dyingGlow = smoothPulse(cycle, 0.58, 0.24) * 0.26;
  const noise =
    Math.sin(elapsed * 29.0) * 0.045 +
    Math.sin(elapsed * 61.0 + 1.8) * 0.035 +
    Math.sin(elapsed * 97.0 + 0.4) * 0.025;
  const blackout = cycle > 0.7 && cycle < 0.93 ? 0.16 : 1.0;
  const intensity = THREE.MathUtils.clamp(
    (firstFlash * 0.62 + secondFlash * 0.48 + dyingGlow + noise) * blackout,
    0.02,
    0.72
  );

  redLightCore.material.opacity = 0.03 + intensity * 0.42;
  redLightGlow.material.opacity = 0.02 + intensity * 0.36;
  redLightCore.scale.setScalar(sceneTwoRedLight.coreSize * (0.78 + intensity * 0.32));
  redLightGlow.scale.setScalar(sceneTwoRedLight.glowSize * (0.8 + intensity * 0.22));
  redLightSpills.forEach((sprite, index) => {
    const delay = index * 0.34;
    const spreadPulse = THREE.MathUtils.clamp(intensity + Math.sin(elapsed * 3.2 + delay) * 0.06, 0.0, 0.68);
    sprite.material.opacity = 0.015 + spreadPulse * 0.22;
    sprite.scale.setScalar(sceneTwoRedLight.spillSize * (0.86 + spreadPulse * 0.26) * (1 - index * 0.08));
  });
}

function showKeyModel() {
  if (keyModelLoaded) {
    keyModelGroup.visible = true;
    return;
  }

  if (keyModelLoading) {
    return;
  }

  keyModelLoading = true;
  objLoader.load(
    keyObject.path,
    (model) => {
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      bounds.getSize(size);
      bounds.getCenter(center);

      const maxSize = Math.max(size.x, size.y, size.z) || 1;
      const scale = keyObject.targetSize / maxSize;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

      model.traverse((child) => {
        if (child.isMesh) {
          child.frustumCulled = false;
          child.material = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            metalness: 0.72,
            roughness: 0.32
          });
        }
      });

      keyModelGroup = new THREE.Group();
      keyModelGroup.position.copy(keyObject.position);
      keyModelGroup.rotation.copy(keyObject.rotation);
      keyModelGroup.add(model);
      scene.add(keyModelGroup);

      keyModelLoaded = true;
      keyModelLoading = false;
    },
    undefined,
    (loadError) => {
      keyModelLoading = false;
      console.error("Key model load failed:", loadError);
    }
  );
}

function showFlashlightModel() {
  if (flashlightCollected) {
    return;
  }

  if (flashlightModelLoaded) {
    flashlightModelGroup.visible = true;
    return;
  }

  if (flashlightModelLoading) {
    return;
  }

  flashlightModelLoading = true;
  textureLoader.load(flashlightObject.texture, (flashlightTexture) => {
    flashlightTexture.colorSpace = THREE.SRGBColorSpace;
    flashlightTexture.minFilter = THREE.LinearFilter;
    flashlightTexture.magFilter = THREE.LinearFilter;
    flashlightTexture.flipY = true;

    objLoader.load(
      flashlightObject.path,
      (model) => {
      const bounds = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      bounds.getSize(size);
      bounds.getCenter(center);

      const maxSize = Math.max(size.x, size.y, size.z) || 1;
      const scale = flashlightObject.targetSize / maxSize;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

      model.traverse((child) => {
        if (child.isMesh) {
          child.frustumCulled = false;
          child.material = new THREE.MeshStandardMaterial({
            map: flashlightTexture,
            color: 0xffffff,
            metalness: 0.35,
            roughness: 0.46
          });
        }
      });

      flashlightModelGroup = new THREE.Group();
      flashlightModelGroup.position.copy(flashlightObject.position);
      flashlightModelGroup.rotation.copy(flashlightObject.rotation);
      flashlightModelGroup.add(model);
      scene.add(flashlightModelGroup);

      flashlightModelLoaded = true;
      flashlightModelLoading = false;
    },
    undefined,
    (loadError) => {
      flashlightModelLoading = false;
      console.error("Flashlight model load failed:", loadError);
    }
    );
  }, undefined, (textureError) => {
    flashlightModelLoading = false;
    console.error("Flashlight texture load failed:", textureError);
  });
}

function createDeskBookPlane(texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  deskBookGroup = new THREE.Group();
  deskBookGroup.position.copy(deskBookObject.position);
  deskBookGroup.position.y += deskBookObject.floatHeight;
  deskBookGroup.rotation.copy(deskBookObject.rotation);
  deskBookGroup.visible = deskBookAvailable;

  const bookGeometry = new THREE.PlaneGeometry(deskBookObject.width, deskBookObject.height, 1, 1);
  const bookMaterial = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  deskBookPlane = new THREE.Mesh(bookGeometry, bookMaterial);
  deskBookPlane.position.z = 0.34;
  deskBookPlane.renderOrder = 4;

  deskBookGroup.add(deskBookPlane);
  scene.add(deskBookGroup);
}

textureLoader.load(
  "./image/全景图1.bmp",
  (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    panoramaMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 1,
      depthWrite: false
    });
    panoramaMesh = new THREE.Mesh(geometry, panoramaMaterial);
    panoramaMesh.renderOrder = 0;
    scene.add(panoramaMesh);
    loading.hidden = true;
    sceneOnePanoramaReady = true;
    if (gameStarted) {
      window.clearTimeout(sceneOneHintTimer);
      sceneOneHintTimer = window.setTimeout(openSceneOneHint, sceneOneHint.delay);
    }
  },
  undefined,
  () => {
    loading.hidden = true;
    error.hidden = false;
  }
);

textureLoader.load("./image/image_1.png", createPaintPlane);
textureLoader.load(computerScreenText.texture, createComputerScreenTextPlane);

function resize() {
  const width = viewer.clientWidth;
  const height = viewer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, true);
  resizeBookRenderer();
}

function updateDeskBookObject(elapsed) {
  if (!deskBookGroup?.visible) {
    return;
  }

  const phase = elapsed * deskBookObject.floatSpeed;
  const bob = Math.sin(phase) * deskBookObject.floatRange;
  const sway = Math.sin(phase * 0.72 + 0.9);
  const tilt = deskBookObject.tiltRange;

  deskBookGroup.position.set(
    deskBookObject.position.x,
    deskBookObject.position.y + deskBookObject.floatHeight + bob,
    deskBookObject.position.z
  );
  deskBookGroup.rotation.set(
    deskBookObject.rotation.x + Math.sin(phase * 0.86) * tilt,
    deskBookObject.rotation.y + sway * tilt * 0.55,
    deskBookObject.rotation.z + Math.sin(phase * 0.53) * tilt * 0.7
  );
}

function updateKeyModel(elapsed) {
  if (!keyModelGroup?.visible) {
    return;
  }

  const phase = elapsed * keyObject.floatSpeed;
  const bob = Math.sin(phase) * keyObject.floatRange;
  const swing = Math.sin(elapsed * keyObject.spinSpeed) * keyObject.swingRange;

  keyModelGroup.position.set(
    keyObject.position.x,
    keyObject.position.y + bob,
    keyObject.position.z
  );
  keyModelGroup.rotation.set(
    keyObject.rotation.x,
    keyObject.rotation.y + swing,
    keyObject.rotation.z + Math.sin(phase * 0.58) * 0.16
  );
}

function updateFlashlightModel(elapsed) {
  if (!flashlightModelGroup?.visible) {
    return;
  }

  const phase = elapsed * flashlightObject.floatSpeed;
  const bob = Math.sin(phase) * flashlightObject.floatRange;
  const side = Math.sin(phase * 0.7 + 0.8) * flashlightObject.sideRange;
  const tilt = flashlightObject.tiltRange;

  flashlightModelGroup.position.set(
    flashlightObject.position.x + side,
    flashlightObject.position.y + bob,
    flashlightObject.position.z + Math.sin(phase * 0.52) * flashlightObject.sideRange * 0.45
  );
  flashlightModelGroup.rotation.set(
    flashlightObject.rotation.x + Math.sin(phase * 0.8) * tilt,
    flashlightObject.rotation.y + Math.sin(phase * 0.62) * tilt,
    flashlightObject.rotation.z + Math.sin(phase * 0.5 + 1.2) * tilt
  );
}

function startComputerScreenBoot() {
  computerScreenTextRevealed = false;
  computerScreenBootActive = true;
  computerScreenBootStartedAt = clock.getElapsedTime();
  electricAudio.currentTime = 0;
  electricAudio.play().catch(() => {});

  if (computerScreenHotspotPlane) {
    computerScreenHotspotPlane.visible = false;
  }
  if (computerScreenTextPlane) {
    computerScreenTextPlane.visible = false;
  }
  if (computerScreenBootFlashPlane) {
    computerScreenBootFlashPlane.visible = true;
  }
}

function updateComputerScreenBoot(elapsed) {
  if (!computerScreenBootActive) {
    return;
  }

  const bootTime = elapsed - computerScreenBootStartedAt;
  const progress = THREE.MathUtils.clamp(bootTime / computerScreenText.bootDuration, 0, 1);
  computerScreenBootUniforms.uProgress.value = progress;
  computerScreenBootUniforms.uTime.value = elapsed;

  if (!computerScreenTextRevealed && bootTime >= computerScreenText.textRevealDelay) {
    computerScreenTextRevealed = true;
    if (computerScreenTextPlane) {
      computerScreenTextPlane.visible = true;
    }
    window.clearTimeout(safeHintTimer);
    safeHintTimer = window.setTimeout(openSafeHint, safeHint.delay);
  }

  if (progress >= 1) {
    computerScreenBootActive = false;
    if (computerScreenBootFlashPlane) {
      computerScreenBootFlashPlane.visible = false;
    }
  }
}

function showDoorPrompt(message) {
  doorPrompt.textContent = message;
  doorPrompt.hidden = false;
  doorPrompt.classList.add("active");

  window.clearTimeout(showDoorPrompt.timeoutId);
  showDoorPrompt.timeoutId = window.setTimeout(() => {
    doorPrompt.classList.remove("active");
    doorPrompt.hidden = true;
  }, 1800);
}

function openSceneOneHint() {
  if (sceneOneHintShown || currentPanoramaIndex !== 1) {
    return;
  }

  sceneOneHintShown = true;
  sceneOneHintText.innerHTML = Array.from(sceneOneHint.text)
    .map((character, index) => {
      const displayCharacter = character === " " ? "&nbsp;" : character;
      return `<span style="animation-delay: ${index * 0.04}s">${displayCharacter}</span>`;
    })
    .join("");
  sceneOneHintOverlay.hidden = false;
  sceneOneHintOverlay.classList.add("active");
}

function closeSceneOneHint() {
  sceneOneHintOverlay.classList.remove("active");
  sceneOneHintOverlay.hidden = true;
  sceneOneHotspotUnlocked = true;

  if (hotspotPlane) {
    hotspotPlane.visible = true;
  }
}

function openSceneTwoHint() {
  if (sceneTwoHintShown || currentPanoramaIndex !== 2) {
    return;
  }

  sceneTwoHintShown = true;
  sceneTwoHintText.innerHTML = Array.from(sceneTwoHint.text)
    .map((character, index) => {
      const displayCharacter = character === " " ? "&nbsp;" : character;
      return `<span style="animation-delay: ${index * 0.045}s">${displayCharacter}</span>`;
    })
    .join("");
  sceneTwoHintOverlay.hidden = false;
  sceneTwoHintOverlay.classList.add("active");
}

function closeSceneTwoHint() {
  sceneTwoHintOverlay.classList.remove("active");
  sceneTwoHintOverlay.hidden = true;

  if (clockHotspotPlane) {
    clockHotspotPlane.visible = true;
  }
}

function openSceneThreeHint() {
  if (sceneThreeHintShown || currentPanoramaIndex !== 3) {
    return;
  }

  sceneThreeHintShown = true;
  sceneThreeHintText.innerHTML = Array.from(sceneThreeHint.text)
    .map((character, index) => {
      const displayCharacter = character === " " ? "&nbsp;" : character;
      return `<span style="animation-delay: ${index * 0.04}s">${displayCharacter}</span>`;
    })
    .join("");
  sceneThreeHintOverlay.hidden = false;
  sceneThreeHintOverlay.classList.add("active");
}

function closeSceneThreeHint() {
  if (safeHintShown && safeHotspotPlane && !safeHotspotPlane.visible) {
    closeSafeHint();
    return;
  }

  sceneThreeHintOverlay.classList.remove("active");
  sceneThreeHintOverlay.hidden = true;
}

function openSafeHint() {
  if (safeHintShown || currentPanoramaIndex !== 3) {
    return;
  }

  safeHintShown = true;
  sceneThreeHintText.innerHTML = Array.from(safeHint.text)
    .map((character, index) => {
      const displayCharacter = character === " " ? "&nbsp;" : character;
      return `<span style="animation-delay: ${index * 0.04}s">${displayCharacter}</span>`;
    })
    .join("");
  sceneThreeHintOverlay.hidden = false;
  sceneThreeHintOverlay.classList.add("active");
}

function closeSafeHint() {
  sceneThreeHintOverlay.classList.remove("active");
  sceneThreeHintOverlay.hidden = true;

  if (safeHotspotPlane) {
    safeHotspotPlane.visible = true;
  }
}

function openClockOverlay() {
  if (clockHotspotPlane) {
    clockHotspotPlane.visible = false;
  }

  clockTickAudio.currentTime = 0;
  clockTickAudio.play().catch(() => {});

  clockOverlay.hidden = false;
  clockOverlay.classList.add("active");
}

function closeClockOverlay() {
  clockOverlay.classList.remove("active");
  clockOverlay.hidden = true;
  clockTickAudio.pause();
  clockTickAudio.currentTime = 0;

  if (quizHotspotPlane) {
    quizHotspotPlane.visible = true;
  }
}

function openQuizOverlay() {
  quizFeedback.textContent = "";
  quizOverlay.hidden = false;
  quizOverlay.classList.add("active");
}

function closeQuizOverlay() {
  quizOverlay.classList.remove("active");
  quizOverlay.hidden = true;
}

function openAccessCardOverlay() {
  accessCardCollected = true;
  inventory.hidden = false;
  inventory.classList.add("active");

  if (accessCardInventorySlot) {
    accessCardInventorySlot.hidden = false;
  }

  accessCardOverlay.hidden = false;
  accessCardOverlay.classList.add("active");
}

function closeAccessCardOverlay() {
  accessCardOverlay.classList.remove("active");
  accessCardOverlay.hidden = true;
}

function handleQuizAnswer(event) {
  const answerIndex = quizOptions.indexOf(event.currentTarget);
  if (answerIndex === 2) {
    quizFeedback.textContent = "";
    closeQuizOverlay();
    if (quizHotspotPlane) {
      quizHotspotPlane.visible = false;
    }
    requestAnimationFrame(openAccessCardOverlay);
    return;
  }

  wrongAnswerAudio.currentTime = 0;
  wrongAnswerAudio.play().catch(() => {});
  quizFeedback.textContent = "回答错误";
}

function hideFirstSceneInteractions() {
  window.clearTimeout(sceneOneHintTimer);
  sceneOneHintOverlay.classList.remove("active");
  sceneOneHintOverlay.hidden = true;
  if (hotspotPlane) hotspotPlane.visible = false;
  if (deskHotspotPlane) deskHotspotPlane.visible = false;
  if (drawerHotspotPlane) drawerHotspotPlane.visible = false;
  if (doorHotspotPlane) doorHotspotPlane.visible = false;
  if (deskBookGroup) deskBookGroup.visible = false;
  if (keyModelGroup) keyModelGroup.visible = false;
  paintFlowEnabled = false;
  paintUniforms.uFlowEnabled.value = 0;
  paintUniforms.uFlowTime.value = 0;
  paintUniforms.uReveal.value = 0;
  if (paintPlane) {
    paintPlane.visible = false;
  }
}

function hideSceneTwoInteractions() {
  sceneTwoHintOverlay.classList.remove("active");
  sceneTwoHintOverlay.hidden = true;
  clockOverlay.classList.remove("active");
  clockOverlay.hidden = true;
  clockTickAudio.pause();
  clockTickAudio.currentTime = 0;
  quizOverlay.classList.remove("active");
  quizOverlay.hidden = true;
  accessCardOverlay.classList.remove("active");
  accessCardOverlay.hidden = true;

  if (clockHotspotPlane) clockHotspotPlane.visible = false;
  if (quizHotspotPlane) quizHotspotPlane.visible = false;
  if (sceneTwoExitHotspotPlane) sceneTwoExitHotspotPlane.visible = false;
  if (flashlightModelGroup) flashlightModelGroup.visible = false;
}

function preloadNextPanorama() {
  if (nextPanoramaMaterial || nextPanoramaLoading) {
    return;
  }

  nextPanoramaLoading = true;
  textureLoader.load(
    panoramaSwitch.nextTexture,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      nextPanoramaMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      nextPanoramaMesh = new THREE.Mesh(geometry, nextPanoramaMaterial);
      nextPanoramaMesh.renderOrder = 1;
      nextPanoramaMesh.visible = false;
      scene.add(nextPanoramaMesh);
      nextPanoramaLoading = false;
    },
    undefined,
    () => {
      nextPanoramaLoading = false;
      showDoorPrompt("第二场景加载失败");
    }
  );
}

function preloadSceneThreePanorama() {
  if (sceneThreePanoramaMaterial || sceneThreePanoramaLoading) {
    return;
  }

  sceneThreePanoramaLoading = true;
  textureLoader.load(
    sceneThreeSwitch.texture,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      sceneThreePanoramaMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        color: new THREE.Color(
          sceneThreeSwitch.panoramaBrightness,
          sceneThreeSwitch.panoramaBrightness,
          sceneThreeSwitch.panoramaBrightness
        ),
        depthWrite: false
      });
      sceneThreePanoramaMesh = new THREE.Mesh(geometry, sceneThreePanoramaMaterial);
      sceneThreePanoramaMesh.renderOrder = 2;
      sceneThreePanoramaMesh.visible = false;
      scene.add(sceneThreePanoramaMesh);
      sceneThreePanoramaLoading = false;
    },
    undefined,
    () => {
      sceneThreePanoramaLoading = false;
      showDoorPrompt(sceneThreeSwitch.loadFailMessage);
    }
  );
}

function startPanoramaSwitch() {
  if (panoramaSwitching || currentPanoramaIndex === 2) {
    return;
  }

  if (!nextPanoramaMaterial || !nextPanoramaMesh) {
    showDoorPrompt("场景正在加载");
    return;
  }

  panoramaSwitching = true;
  panoramaSwitchStart = clock.getElapsedTime();
  doorAudio.currentTime = 0;
  doorAudio.play().catch(() => {});
  nextPanoramaMesh.visible = true;
  nextPanoramaMaterial.opacity = 0;
  hideFirstSceneInteractions();
  doorHotspotAvailable = false;
}

function updatePanoramaSwitch(elapsed) {
  if (!panoramaSwitching || !panoramaMaterial || !nextPanoramaMaterial) {
    return;
  }

  const rawProgress = THREE.MathUtils.clamp(
    (elapsed - panoramaSwitchStart) / panoramaSwitch.duration,
    0,
    1
  );
  const progress = easeInOutSine(rawProgress);

  panoramaMaterial.opacity = 1 - progress;
  nextPanoramaMaterial.opacity = progress;

  if (rawProgress >= 1) {
    panoramaSwitching = false;
    currentPanoramaIndex = 2;
    panoramaMaterial.opacity = 0;
    nextPanoramaMaterial.opacity = 1;
    if (panoramaMesh) {
      panoramaMesh.visible = false;
    }
    hideFirstSceneInteractions();
    rainAudio.pause();
    footstepAudio.currentTime = 0;
    footstepAudio.play().catch(() => {});
    setSceneTwoRedLightVisible(true);
    showFlashlightModel();
    preloadSceneThreePanorama();
    window.clearTimeout(sceneTwoHintTimer);
    sceneTwoHintTimer = window.setTimeout(openSceneTwoHint, sceneTwoHint.delay);
  }
}

function applySceneThreeNightLighting() {
  ambientLight.intensity = sceneThreeSwitch.ambientIntensity;
  keyLight.intensity = sceneThreeSwitch.directionalIntensity;

  if (sceneThreePanoramaMaterial) {
    const brightness = sceneThreeSwitch.panoramaBrightness;
    sceneThreePanoramaMaterial.color.setRGB(brightness, brightness, brightness);
  }
}

function startSceneThreeSwitch() {
  if (corridorRunActive || panoramaSwitching || currentPanoramaIndex !== 2) {
    return;
  }

  if (!sceneThreePanoramaMaterial || !sceneThreePanoramaMesh) {
    preloadSceneThreePanorama();
    showDoorPrompt(sceneThreeSwitch.preloadMessage);
    return;
  }

  corridorRunActive = true;
  corridorRunStart = clock.getElapsedTime();
  corridorRunStartFov = camera.fov;
  corridorRunStartCameraPosition.copy(camera.position);
  corridorRunStartQuaternion.copy(camera.quaternion);
  camera.lookAt(sceneTwoExitHotspot.position);
  corridorRunTargetQuaternion.copy(camera.quaternion);
  sceneThreeEntryCameraPosition
    .copy(sceneThreeSwitch.entryLookAt)
    .normalize()
    .multiplyScalar(-0.1);
  camera.position.copy(sceneThreeEntryCameraPosition);
  camera.lookAt(0, 0, 0);
  sceneThreeEntryQuaternion.copy(camera.quaternion);
  camera.position.copy(corridorRunStartCameraPosition);
  camera.quaternion.copy(corridorRunStartQuaternion);
  corridorRunCardSoundPlayed = false;
  sceneThreeNightApplied = false;
  sceneThreePanoramaMesh.visible = true;
  sceneThreePanoramaMaterial.opacity = 0;
  sceneFadeOverlay.style.opacity = "0";
  controls.enabled = false;
  hideSceneTwoInteractions();
  setSceneTwoRedLightVisible(false);
  corridorRunOverlay.classList.add("active");

  footstepAudio.playbackRate = 1.22;
  footstepAudio.volume = 0.7;
  footstepAudio.play().catch(() => {});
}

function updateSceneThreeSwitch(elapsed) {
  if (!corridorRunActive || !nextPanoramaMaterial || !sceneThreePanoramaMaterial) {
    return;
  }

  const rawProgress = THREE.MathUtils.clamp(
    (elapsed - corridorRunStart) / sceneThreeSwitch.duration,
    0,
    1
  );
  const turnProgress = easeInOutCubic(Math.min(rawProgress / sceneThreeSwitch.turnEnd, 1));
  const pushProgress = easeInOutCubic(
    THREE.MathUtils.clamp(
      (rawProgress - sceneThreeSwitch.pushStart) / (sceneThreeSwitch.fadeOutStart - sceneThreeSwitch.pushStart),
      0,
      1
    )
  );
  const fadeOutProgress = easeInOutSine(
    THREE.MathUtils.clamp(
      (rawProgress - sceneThreeSwitch.fadeOutStart) / (sceneThreeSwitch.fadeOutEnd - sceneThreeSwitch.fadeOutStart),
      0,
      1
    )
  );
  const fadeInProgress = easeInOutSine(
    THREE.MathUtils.clamp(
      (rawProgress - sceneThreeSwitch.switchAt) / (sceneThreeSwitch.fadeInEnd - sceneThreeSwitch.switchAt),
      0,
      1
    )
  );
  const hasEnteredSceneThree = rawProgress >= sceneThreeSwitch.switchAt;
  const blackoutOpacity = hasEnteredSceneThree ? 1 - fadeInProgress : fadeOutProgress;
  const motionStrength = smoothstep(0.08, 0.38, rawProgress) * (1 - smoothstep(0.8, 1, rawProgress));
  const runBob = Math.sin(rawProgress * Math.PI * 22) * motionStrength * 0.045;
  const runSway = Math.sin(rawProgress * Math.PI * 11) * motionStrength * 0.018;

  if (hasEnteredSceneThree) {
    camera.position.copy(sceneThreeEntryCameraPosition);
    camera.quaternion.copy(sceneThreeEntryQuaternion);
    camera.fov = THREE.MathUtils.lerp(sceneThreeSwitch.pushFov, sceneThreeSwitch.settleFov, fadeInProgress);
    if (!sceneThreeNightApplied) {
      sceneThreeNightApplied = true;
      setSceneTwoRedLightVisible(false);
      applySceneThreeNightLighting();
      setFlashlightDarknessEnabled(true);
    }
  } else {
    camera.quaternion.slerpQuaternions(corridorRunStartQuaternion, corridorRunTargetQuaternion, turnProgress);
    camera.fov = THREE.MathUtils.lerp(corridorRunStartFov, sceneThreeSwitch.pushFov, pushProgress);
    camera.position.set(
      corridorRunStartCameraPosition.x + runSway,
      corridorRunStartCameraPosition.y + runBob,
      corridorRunStartCameraPosition.z
    );
  }
  camera.updateProjectionMatrix();

  if (!corridorRunCardSoundPlayed && rawProgress >= sceneThreeSwitch.cardSoundAt) {
    corridorRunCardSoundPlayed = true;
    cardSwipeAudio.currentTime = 0;
    cardSwipeAudio.play().catch(() => {});
  }

  nextPanoramaMaterial.opacity = hasEnteredSceneThree ? 0 : 1;
  sceneThreePanoramaMaterial.opacity = hasEnteredSceneThree ? 1 : 0;
  corridorRunOverlay.style.setProperty("--run-progress", String(rawProgress));
  corridorRunOverlay.style.setProperty("--run-fade", String(blackoutOpacity));
  sceneFadeOverlay.style.opacity = String(THREE.MathUtils.clamp(blackoutOpacity, 0, 1));

  if (rawProgress >= 1) {
    corridorRunActive = false;
    currentPanoramaIndex = 3;
    nextPanoramaMaterial.opacity = 0;
    sceneThreePanoramaMaterial.opacity = 1;
    if (nextPanoramaMesh) {
      nextPanoramaMesh.visible = false;
    }
    footstepAudio.pause();
    footstepAudio.playbackRate = 1;
    footstepAudio.volume = 0.52;
    officeAmbientAudio.currentTime = 0;
    officeAmbientAudio.play().catch(() => {});
    computerScreenTextRevealed = false;
    computerScreenBootActive = false;
    if (computerScreenTextPlane) {
      computerScreenTextPlane.visible = false;
    }
    if (computerScreenBootFlashPlane) {
      computerScreenBootFlashPlane.visible = false;
    }
    if (computerScreenHotspotPlane) {
      computerScreenHotspotPlane.visible = false;
    }
    if (batteryHotspotPlane) {
      batteryHotspotPlane.visible = !batteryCollected;
    }
    if (batteryCollected && computerScreenHotspotPlane) {
      computerScreenHotspotPlane.visible = true;
    }
    if (safeHotspotPlane) {
      safeHotspotPlane.visible = false;
    }
    if (officeDoorHotspotPlane) {
      officeDoorHotspotPlane.visible = false;
    }
    sceneThreeHintShown = false;
    safeHintShown = false;
    window.clearTimeout(sceneThreeHintTimer);
    window.clearTimeout(safeHintTimer);
    sceneThreeHintTimer = window.setTimeout(openSceneThreeHint, sceneThreeHint.delay);
    camera.position.copy(sceneThreeEntryCameraPosition);
    camera.quaternion.copy(sceneThreeEntryQuaternion);
    camera.fov = sceneThreeSwitch.settleFov;
    camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0);
    controls.enabled = true;
    controls.update();
    corridorRunOverlay.classList.remove("active");
    corridorRunOverlay.style.removeProperty("--run-progress");
    corridorRunOverlay.style.removeProperty("--run-fade");
    sceneFadeOverlay.style.opacity = "0";
  }
}

function animate() {
  const elapsed = clock.getElapsedTime();
  paintUniforms.uTime.value = elapsed;
  hotspotUniforms.uTime.value = elapsed;
  updateDeskBookObject(elapsed);
  updateKeyModel(elapsed);
  updateFlashlightModel(elapsed);
  updateComputerScreenBoot(elapsed);
  updatePanoramaSwitch(elapsed);
  updateSceneThreeSwitch(elapsed);
  updateSceneTwoRedLight(elapsed);

  let flashStrength = 0;
  if (lightningActive) {
    const thunderTime = elapsed - thunderStartedAt;
    const fade = 1 - THREE.MathUtils.clamp(thunderTime / effectTiming.lightningDuration, 0, 1);
    const bursts =
      Math.max(0, Math.sin(thunderTime * 23.0)) * 0.42 +
      Math.max(0, Math.sin(thunderTime * 47.0 + 1.7)) * 0.34 +
      Math.max(0, Math.sin(thunderTime * 79.0 + 0.4)) * 0.24;

    flashStrength = Math.pow(bursts, 1.7) * fade;

    if (thunderTime >= effectTiming.revealDelay && !paintFlowEnabled) {
      paintFlowEnabled = true;
      paintFlowStartedAt = elapsed;
      paintPlane.visible = true;
      paintUniforms.uFlowEnabled.value = 1;
      paintUniforms.uFlowTime.value = 0;
      paintUniforms.uReveal.value = 0;
    }

    if (thunderTime >= effectTiming.lightningDuration) {
      lightningActive = false;
      lightningOverlay.style.opacity = "0";
    }
  }

  if (panoramaMaterial) {
    const brightness = 1 + flashStrength * 1.65;
    panoramaMaterial.color.setRGB(brightness, brightness, brightness);
    if (nextPanoramaMaterial) {
      nextPanoramaMaterial.color.setRGB(brightness, brightness, brightness);
    }
  }

  lightningOverlay.style.opacity = String(THREE.MathUtils.clamp(flashStrength * 0.58, 0, 0.82));

  if (paintFlowEnabled) {
    const flowTime = elapsed - paintFlowStartedAt;
    paintUniforms.uFlowTime.value = flowTime;
    paintUniforms.uReveal.value = Math.min(flowTime * 1.8, 1);
  }

  if (!bookIsOpen) {
    if (!corridorRunActive) {
      controls.update();
    }
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

function updatePointer(event) {
  const bounds = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
}

function openKeyCollectPanel() {
  if (keyCollected || keyCollectPanelOpen) {
    return;
  }

  keyCollectPanelOpen = true;
  collectOverlay.hidden = false;
  collectOverlay.classList.add("active");
}

function closeKeyCollectPanel() {
  keyCollectPanelOpen = false;
  collectOverlay.classList.remove("active");
  collectOverlay.hidden = true;
}

function collectKey() {
  keyCollected = true;
  closeKeyCollectPanel();
  inventory.hidden = false;
  inventory.classList.add("active");

  if (keyModelGroup) {
    keyModelGroup.visible = false;
  }
}

function openFlashlightCollectPanel() {
  if (flashlightCollected || flashlightCollectPanelOpen) {
    return;
  }

  flashlightCollectPanelOpen = true;
  flashlightCollectOverlay.hidden = false;
  flashlightCollectOverlay.classList.add("active");
}

function closeFlashlightCollectPanel() {
  flashlightCollectPanelOpen = false;
  flashlightCollectOverlay.classList.remove("active");
  flashlightCollectOverlay.hidden = true;
}

function collectFlashlight() {
  flashlightCollected = true;
  closeFlashlightCollectPanel();
  inventory.hidden = false;
  inventory.classList.add("active");

  if (flashlightInventorySlot) {
    flashlightInventorySlot.hidden = false;
  }

  if (flashlightModelGroup) {
    flashlightModelGroup.visible = false;
  }

  preloadSceneThreePanorama();
  if (sceneTwoExitHotspotPlane && currentPanoramaIndex === 2) {
    sceneTwoExitHotspotPlane.visible = true;
  }
}

function setFlashlightBeamPosition(clientX = window.innerWidth / 2, clientY = window.innerHeight / 2) {
  flashlightBeamOverlay.style.setProperty("--beam-x", `${clientX}px`);
  flashlightBeamOverlay.style.setProperty("--beam-y", `${clientY}px`);
}

function setFlashlightBeamEnabled(enabled) {
  if (!flashlightCollected || !batteryCollected) {
    return;
  }

  flashlightBeamEnabled = enabled;
  flashlightBeamOverlay.classList.toggle("active", flashlightBeamEnabled);
  flashlightBeamOverlay.classList.toggle("dark", flashlightDarknessEnabled || flashlightBeamEnabled);
  flashlightInventorySlot?.classList.toggle("active", flashlightBeamEnabled);

  if (flashlightBeamEnabled) {
    setFlashlightBeamPosition();
  }
}

function setFlashlightDarknessEnabled(enabled) {
  flashlightDarknessEnabled = enabled;
  flashlightBeamOverlay.classList.toggle("dark", flashlightDarknessEnabled || flashlightBeamEnabled);
}

function toggleFlashlightBeam() {
  if (!batteryCollected) {
    showDoorPrompt("需要先收集电池");
    return;
  }
  setFlashlightBeamEnabled(!flashlightBeamEnabled);
}


function openBatteryCollectPanel() {
  if (batteryCollected || batteryCollectPanelOpen) {
    return;
  }

  batteryCollectPanelOpen = true;
  batteryCollectOverlay.hidden = false;
  batteryCollectOverlay.classList.add("active");
}

function closeBatteryCollectPanel() {
  batteryCollectPanelOpen = false;
  batteryCollectOverlay.classList.remove("active");
  batteryCollectOverlay.hidden = true;
}

function collectBattery() {
  batteryCollected = true;
  closeBatteryCollectPanel();
  inventory.hidden = false;
  inventory.classList.add("active");

  if (batteryInventorySlot) {
    batteryInventorySlot.hidden = false;
  }
  if (batteryHotspotPlane) {
    batteryHotspotPlane.visible = false;
  }
  if (computerScreenHotspotPlane && currentPanoramaIndex === 3 && !computerScreenTextRevealed) {
    computerScreenHotspotPlane.visible = true;
  }
}

function renderSafeDial(dial, value) {
  const normalizedValue = (value + 10) % 10;
  dial.dataset.value = String(normalizedValue);
  dial.setAttribute("aria-valuenow", String(normalizedValue));
  const strip = dial.querySelector(".safe-dial-strip");
  if (strip) {
    strip.style.transform = `translateY(${-normalizedValue * 54}px)`;
  }
}

function playSafeDialTick() {
  const now = performance.now();
  if (now - lastSafeDialTickAt < 36) {
    return;
  }
  lastSafeDialTickAt = now;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  safeDialAudioContext ||= new AudioContextClass();
  const context = safeDialAudioContext;
  if (context.state === "suspended") {
    context.resume().catch(() => {});
  }

  const startTime = context.currentTime;
  const highOscillator = context.createOscillator();
  const lowOscillator = context.createOscillator();
  const highGain = context.createGain();
  const lowGain = context.createGain();

  highOscillator.type = "square";
  highOscillator.frequency.setValueAtTime(720, startTime);
  highOscillator.frequency.exponentialRampToValueAtTime(240, startTime + 0.045);
  highGain.gain.setValueAtTime(0.075, startTime);
  highGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);

  lowOscillator.type = "triangle";
  lowOscillator.frequency.setValueAtTime(150, startTime);
  lowOscillator.frequency.exponentialRampToValueAtTime(85, startTime + 0.06);
  lowGain.gain.setValueAtTime(0.045, startTime);
  lowGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.065);

  highOscillator.connect(highGain);
  lowOscillator.connect(lowGain);
  highGain.connect(context.destination);
  lowGain.connect(context.destination);
  highOscillator.start(startTime);
  lowOscillator.start(startTime);
  highOscillator.stop(startTime + 0.055);
  lowOscillator.stop(startTime + 0.07);
}

function setSafeDialValue(index, value, playSound = true) {
  const dial = safeDials[index];
  if (!dial) {
    return;
  }

  const previousValue = Number(dial.dataset.value || 0);
  const normalizedValue = (value + 10) % 10;
  if (previousValue === normalizedValue) {
    return;
  }

  renderSafeDial(dial, value);
  if (playSound) {
    playSafeDialTick();
  }
}

function stepSafeDial(index, delta) {
  const dial = safeDials[index];
  if (!dial) {
    return;
  }

  const currentValue = Number(dial.dataset.value || 0);
  setSafeDialValue(index, currentValue + delta);
}

function setupSafeDials() {
  safeDials.forEach((dial, index) => {
    const strip = dial.querySelector(".safe-dial-strip");
    if (strip && !strip.children.length) {
      strip.innerHTML = Array.from({ length: 10 }, (_, digit) => `<div class="safe-dial-number">${digit}</div>`).join("");
    }

    renderSafeDial(dial, 0);

    const upButton = dial.querySelector(".safe-dial-up");
    const downButton = dial.querySelector(".safe-dial-down");
    upButton?.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      event.preventDefault();
    });
    downButton?.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      event.preventDefault();
    });
    upButton?.addEventListener("click", (event) => {
      event.stopPropagation();
      stepSafeDial(index, -1);
    });
    downButton?.addEventListener("click", (event) => {
      event.stopPropagation();
      stepSafeDial(index, 1);
    });
    dial.addEventListener("wheel", (event) => {
      event.preventDefault();
      stepSafeDial(index, event.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    dial.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".safe-dial-button")) {
        return;
      }
      activeSafeDial = index;
      activeSafeDialStartY = event.clientY;
      activeSafeDialStartValue = Number(dial.dataset.value || 0);
      dial.setPointerCapture(event.pointerId);
    });
    dial.addEventListener("pointermove", (event) => {
      if (activeSafeDial !== index) {
        return;
      }

      const dragSteps = Math.round((event.clientY - activeSafeDialStartY) / 28);
      setSafeDialValue(index, activeSafeDialStartValue + dragSteps);
    });
    dial.addEventListener("pointerup", () => {
      activeSafeDial = null;
    });
    dial.addEventListener("pointercancel", () => {
      activeSafeDial = null;
    });
  });
}

function openSafeOverlay() {
  if (safeUnlocked) {
    return;
  }

  setFlashlightBeamEnabled(false);
  safeOverlayOpen = true;
  safeFeedback.textContent = "";
  safeOverlay.hidden = false;
  safeOverlay.classList.add("active");
}

function closeSafeOverlay() {
  safeOverlayOpen = false;
  safeOverlay.classList.remove("active");
  safeOverlay.hidden = true;
}

function openFinalSwitchOverlay() {
  finalSwitchOverlayOpen = true;
  finalSwitchOverlay.hidden = false;
  finalSwitchOverlay.classList.add("active");
}

function closeFinalSwitchOverlay() {
  finalSwitchOverlayOpen = false;
  finalSwitchOverlay.classList.remove("active");
  finalSwitchOverlay.hidden = true;
}

function openFinalExitHint() {
  window.clearTimeout(showDoorPrompt.timeoutId);
  doorPrompt.classList.remove("active");
  doorPrompt.hidden = true;

  [rainAudio, footstepAudio, officeAmbientAudio, clockTickAudio].forEach((audio) => {
    audio.pause();
    audio.currentTime = 0;
  });

  finalExitHintText.innerHTML = Array.from("系统提示：恭喜你顺利逃出！")
    .map((character, index) => {
      const displayCharacter = character === " " ? "&nbsp;" : character;
      return `<span style="animation-delay: ${index * 0.04}s">${displayCharacter}</span>`;
    })
    .join("");
  finalExitHintOverlay.hidden = false;
  finalExitHintOverlay.classList.add("active");
}

function playSwitchBeep() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  switchBeepAudioContext ||= new AudioContextClass();
  const context = switchBeepAudioContext;
  const startTime = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(880, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(1180, startTime + 0.08);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.22, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.18);
}

function activateOfficeDoorHotspot() {
  playSwitchBeep();
  closeFinalSwitchOverlay();
  if (officeDoorHotspotPlane) {
    officeDoorHotspotPlane.visible = true;
  }
}

function tryUnlockSafe() {
  const code = safeDials.map((dial) => dial.dataset.value || "0").join("");
  if (code !== "284") {
    safeFeedback.textContent = "密码错误";
    wrongAnswerAudio.currentTime = 0;
    wrongAnswerAudio.play().catch(() => {});
    return;
  }

  safeUnlocked = true;
  safeFeedback.textContent = "";
  safeOpenAudio.currentTime = 0;
  safeOpenAudio.play().catch(() => {});
  closeSafeOverlay();
  if (safeHotspotPlane) {
    safeHotspotPlane.visible = false;
  }
  openFinalSwitchOverlay();
}

canvas.addEventListener("pointerdown", (event) => {
  clickStart.set(event.clientX, event.clientY);
  startRainAudio();
});

viewer.addEventListener("pointermove", (event) => {
  if (flashlightBeamEnabled) {
    setFlashlightBeamPosition(event.clientX, event.clientY);
  }
});

canvas.addEventListener("pointerup", (event) => {
  if (keyCollectPanelOpen || flashlightCollectPanelOpen || batteryCollectPanelOpen || safeOverlayOpen || finalSwitchOverlayOpen || corridorRunActive) {
    return;
  }

  const pointerEnd = new THREE.Vector2(event.clientX, event.clientY);
  if (clickStart.distanceTo(pointerEnd) > 5) {
    return;
  }

  updatePointer(event);
  raycaster.setFromCamera(pointer, camera);

  if (hotspotPlane?.visible) {
    const [blackboardHit] = raycaster.intersectObject(hotspotPlane);
    if (blackboardHit) {
      startRainAudio();
      startThunderSequence();
      hotspotPlane.visible = false;
      deskBookAvailable = true;

      if (deskBookGroup) {
        deskBookGroup.visible = true;
      }
      if (deskHotspotPlane) {
        deskHotspotPlane.visible = true;
      }

      return;
    }
  }

  if (deskHotspotPlane?.visible) {
    const [deskHit] = raycaster.intersectObject(deskHotspotPlane);
    if (deskHit) {
      deskBookAvailable = false;
      deskHotspotPlane.visible = false;
      openBookAnimation();
      return;
    }
  }

  if (drawerHotspotPlane?.visible) {
    const [drawerHit] = raycaster.intersectObject(drawerHotspotPlane);
    if (drawerHit) {
      drawerHotspotPlane.visible = false;
      owlAudio.currentTime = 0;
      owlAudio.play().catch(() => {});
      showKeyModel();
      preloadNextPanorama();
      doorHotspotAvailable = true;
      if (doorHotspotPlane) {
        doorHotspotPlane.visible = doorHotspotAvailable;
      }
      return;
    }
  }

  if (doorHotspotPlane?.visible) {
    const [doorHit] = raycaster.intersectObject(doorHotspotPlane);
    if (doorHit) {
      if (!keyCollected) {
        showDoorPrompt("收集钥匙，才能打开大门");
        return;
      }

      startPanoramaSwitch();
      return;
    }
  }

  if (keyModelGroup?.visible && !keyCollected) {
    const keyHits = raycaster.intersectObject(keyModelGroup, true);
    if (keyHits.length) {
      openKeyCollectPanel();
      return;
    }
  }

  if (flashlightModelGroup?.visible && !flashlightCollected) {
    const flashlightHits = raycaster.intersectObject(flashlightModelGroup, true);
    if (flashlightHits.length) {
      collectItemAudio.currentTime = 0;
      collectItemAudio.play().catch(() => {});
      openFlashlightCollectPanel();
      return;
    }
  }

  if (sceneTwoExitHotspotPlane?.visible && flashlightCollected && currentPanoramaIndex === 2) {
    const [sceneTwoExitHit] = raycaster.intersectObject(sceneTwoExitHotspotPlane);
    if (sceneTwoExitHit) {
      startSceneThreeSwitch();
      return;
    }
  }

  if (batteryHotspotPlane?.visible && currentPanoramaIndex === 3) {
    const [batteryHit] = raycaster.intersectObject(batteryHotspotPlane);
    if (batteryHit) {
      drawerOpenAudio.currentTime = 0;
      drawerOpenAudio.play().catch(() => {});
      openBatteryCollectPanel();
      return;
    }
  }

  if (computerScreenHotspotPlane?.visible && currentPanoramaIndex === 3) {
    const [computerScreenHit] = raycaster.intersectObject(computerScreenHotspotPlane);
    if (computerScreenHit) {
      startComputerScreenBoot();
      return;
    }
  }

  if (safeHotspotPlane?.visible && currentPanoramaIndex === 3) {
    const [safeHit] = raycaster.intersectObject(safeHotspotPlane);
    if (safeHit) {
      openSafeOverlay();
      return;
    }
  }

  if (officeDoorHotspotPlane?.visible && currentPanoramaIndex === 3) {
    const [officeDoorHit] = raycaster.intersectObject(officeDoorHotspotPlane);
    if (officeDoorHit) {
      officeDoorOpenAudio.currentTime = 0;
      officeDoorOpenAudio.play().catch(() => {});
      if (officeDoorHotspotPlane) {
        officeDoorHotspotPlane.visible = false;
      }
      openFinalExitHint();
      return;
    }
  }

  if (clockHotspotPlane?.visible) {
    const [clockHit] = raycaster.intersectObject(clockHotspotPlane);
    if (clockHit) {
      openClockOverlay();
      return;
    }
  }

  if (quizHotspotPlane?.visible) {
    const [quizHit] = raycaster.intersectObject(quizHotspotPlane);
    if (quizHit) {
      openQuizOverlay();
    }
  }
});

function startRainAudio() {
  if (sceneHasStarted) {
    return;
  }

  sceneHasStarted = true;
  rainAudio.play().catch(() => {
    sceneHasStarted = false;
  });
}

function startThunderSequence() {
  thunderAudio.currentTime = 0;
  thunderAudio.play().catch(() => {});

  thunderStartedAt = clock.getElapsedTime();
  lightningActive = true;
  paintFlowEnabled = false;
  paintPlane.visible = false;
  paintUniforms.uFlowEnabled.value = 0;
  paintUniforms.uFlowTime.value = 0;
  paintUniforms.uReveal.value = 0;
}

function enterGameFromStart() {
  if (gameStarted) {
    return;
  }

  gameStarted = true;
  startOverlay.classList.add("leaving");
  startRainAudio();

  if (sceneOnePanoramaReady) {
    window.clearTimeout(sceneOneHintTimer);
    sceneOneHintTimer = window.setTimeout(openSceneOneHint, sceneOneHint.delay);
  }

  window.setTimeout(() => {
    startOverlay.hidden = true;
  }, 650);
}

function easeInOutCubic(value) {
  return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
}

function easeInOutSine(value) {
  return 0.5 - Math.cos(value * Math.PI) * 0.5;
}

function smoothPulse(value, center, width) {
  const distance = Math.abs(value - center);
  return 1 - smoothstep(width * 0.28, width, distance);
}

function smoothstep(edge0, edge1, value) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createBookTexture(src) {
  const texture = textureLoader.load(src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.generateMipmaps = false;
  return texture;
}

function ensureBookTextures() {
  if (bookTextures.length) {
    return;
  }

  bookTextures.push(...bookPages.map(createBookTexture));
}

ensureBookTextures();

function createPageMaterial(texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFrontTexture: { value: texture },
      uBackTexture: { value: texture }
    },
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    alphaTest: 0.02,
    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform sampler2D uFrontTexture;
      uniform sampler2D uBackTexture;

      varying vec2 vUv;

      void main() {
        vec4 frontColor = texture2D(uFrontTexture, vUv);
        vec4 backColor = texture2D(uBackTexture, vec2(1.0 - vUv.x, vUv.y));
        vec4 color = gl_FrontFacing ? frontColor : backColor;

        if (color.a < 0.02) {
          discard;
        }

        color.rgb *= gl_FrontFacing ? 1.0 : 0.94;
        gl_FragColor = color;
      }
    `
  });
}

function createPageObject(texture, index) {
  const geometry = new THREE.PlaneGeometry(pageWidth, pageHeight, pageWidthSegments, pageHeightSegments);
  geometry.rotateX(-Math.PI / 2);

  const mesh = new THREE.Mesh(geometry, createPageMaterial(texture));
  mesh.userData.basePositions = geometry.attributes.position.array.slice();
  mesh.userData.bendProgress = -1;
  mesh.position.x = pageWidth / 2;

  const pivot = new THREE.Group();
  pivot.add(mesh);

  return { index, mesh, pivot };
}

function bendPageGeometry(mesh, progress, angle = 0) {
  const bendKey = progress + angle * 0.001;
  if (Math.abs(mesh.userData.bendProgress - bendKey) < 0.0001) {
    return;
  }

  const positions = mesh.geometry.attributes.position.array;
  const base = mesh.userData.basePositions;
  const active = Math.sin(progress * Math.PI);
  const bendDirection = Math.cos(angle);
  const bendStrength = active * 1.08;
  const curlStrength = active * 0.62;
  const twistStrength = active * 0.18;

  for (let i = 0; i < positions.length; i += 3) {
    const x = base[i];
    const y = base[i + 1];
    const z = base[i + 2];
    const normalized = (x + pageWidth / 2) / pageWidth;
    const zNormalized = z / (pageHeight / 2);
    const hingeFalloff = Math.pow(normalized, 1.18);
    const wave = Math.sin(normalized * Math.PI);
    const leadingEdge = Math.pow(normalized, 2.25);
    const localTwist = zNormalized * twistStrength * hingeFalloff;
    const verticalBend = Math.pow(normalized, 1.34) * bendStrength + wave * curlStrength * 0.38 + localTwist;

    positions[i] = x;
    positions[i + 1] = y + verticalBend * bendDirection;
    positions[i + 2] = z + wave * curlStrength - leadingEdge * curlStrength * 0.78;
  }

  mesh.geometry.attributes.position.needsUpdate = true;
  mesh.userData.bendProgress = bendKey;
}

function getRightStackOffset(index, startIndex) {
  const remaining = bookPages.length - startIndex;
  const ordinal = index - startIndex;
  return Math.max(0, remaining - 1 - ordinal);
}

function updateBookPages(completedCount, activeIndex = -1, rawProgress = 0) {
  const easedProgress = easeInOutSine(rawProgress);
  const activeLift = Math.sin(rawProgress * Math.PI);
  const rightStartIndex = activeIndex >= 0 ? activeIndex + 1 : completedCount;
  const activeLiftOffset = activeLift * 0.055;

  bookPageObjects.forEach((page) => {
    const { index, mesh, pivot } = page;
    let angle = 0;
    let stackOffset = 0;
    let driftOffset = 0;
    let bendProgress = 0;

    if (index < completedCount) {
      angle = Math.PI;
      stackOffset = index;
      driftOffset = -(completedCount - 1 - index) * pageStackDrift;
    } else if (index === activeIndex) {
      const startOffset = getRightStackOffset(index, index);
      const endOffset = index;
      const startDrift = 0;
      const endDrift = 0;

      angle = Math.PI * easedProgress;
      stackOffset = THREE.MathUtils.lerp(startOffset, endOffset, easedProgress);
      driftOffset = THREE.MathUtils.lerp(startDrift, endDrift, easedProgress);
      bendProgress = rawProgress;
    } else {
      const rightOffset = getRightStackOffset(index, rightStartIndex);
      angle = 0;
      stackOffset = rightOffset;
      driftOffset = (index - rightStartIndex) * pageStackDrift;
    }

    pivot.visible = true;
    const yPosition = 0.04 + stackOffset * pageThickness + (index === activeIndex ? activeLiftOffset : 0);

    if (pivot.userData.angle !== angle) {
      pivot.rotation.z = angle;
      pivot.userData.angle = angle;
    }

    if (
      pivot.userData.yPosition !== yPosition ||
      pivot.userData.driftOffset !== driftOffset
    ) {
      pivot.position.set(0, yPosition, driftOffset);
      pivot.userData.yPosition = yPosition;
      pivot.userData.driftOffset = driftOffset;
    }

    bendPageGeometry(mesh, bendProgress, angle);
  });
}

function resizeBookRenderer() {
  if (!bookRenderer) {
    return;
  }

  const width = bookElement.clientWidth;
  const height = bookElement.clientHeight;
  bookRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  bookRenderer.setSize(width, height, false);
  bookCamera.aspect = width / height;
  bookCamera.updateProjectionMatrix();
}

function initBookScene() {
  if (bookInitialized) {
    resizeBookRenderer();
    return;
  }

  ensureBookTextures();
  bookRenderer = new THREE.WebGLRenderer({
    canvas: bookCanvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  bookScene = new THREE.Scene();
  bookCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
  bookCamera.position.set(0, 4.6, 6.2);
  bookCamera.lookAt(0, 0, 0);

  bookTable = new THREE.Mesh(
    new THREE.PlaneGeometry(pageWidth * 2.45, pageHeight * 1.22),
    new THREE.MeshBasicMaterial({ color: 0x17110d, transparent: true, opacity: 0.78 })
  );
  bookTable.rotation.x = -Math.PI / 2;
  bookTable.position.y = -0.02;
  bookScene.add(bookTable);

  bookSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.055, pageHeight * 1.03),
    new THREE.MeshBasicMaterial({ color: 0x2a1711 })
  );
  bookSpine.position.y = 0.04;
  bookScene.add(bookSpine);

  bookPageObjects = bookTextures.map((texture, index) => createPageObject(texture, index));
  bookPageObjects.forEach((page) => bookScene.add(page.pivot));

  updateBookPages(0);
  resizeBookRenderer();
  bookTextures.forEach((texture) => bookRenderer.initTexture(texture));
  bookRenderer.compile(bookScene, bookCamera);
  bookInitialized = true;
}

function updateBookAnimation() {
  if (!bookIsOpen) {
    return;
  }

  const elapsed = (performance.now() - bookAnimationStartedAt) / 1000;
  const stepDuration = bookTiming.turnDuration + bookTiming.pause;
  const pageCount = bookPages.length - 1;
  const stepIndex = Math.min(Math.floor(elapsed / stepDuration), pageCount - 1);
  const localTime = elapsed - stepIndex * stepDuration;

  if (elapsed >= bookTotalDuration) {
    updateBookPages(4);
  } else if (localTime <= bookTiming.turnDuration) {
    const rawProgress = THREE.MathUtils.clamp(localTime / bookTiming.turnDuration, 0, 1);
    updateBookPages(stepIndex, stepIndex, rawProgress);
  } else {
    updateBookPages(stepIndex + 1);
  }

  bookRenderer.render(bookScene, bookCamera);
  bookAnimationFrame = requestAnimationFrame(updateBookAnimation);
}

function openBookAnimation() {
  bookOverlay.hidden = false;
  bookOverlay.classList.add("active");
  initBookScene();
  bookFlipAudio.currentTime = 0;
  bookFlipAudio.play().catch(() => {});
  bookIsOpen = true;
  bookAnimationStartedAt = performance.now();
  updateBookPages(0);
  cancelAnimationFrame(bookAnimationFrame);
  updateBookAnimation();
}

function closeBookAnimation() {
  bookIsOpen = false;
  cancelAnimationFrame(bookAnimationFrame);
  bookFlipAudio.pause();
  bookFlipAudio.currentTime = 0;
  bookOverlay.classList.remove("active");
  bookOverlay.hidden = true;

  if (drawerHotspotPlane) {
    drawerHotspotPlane.visible = true;
  }
}

bookCloseButton.addEventListener("click", closeBookAnimation);
startExploreButton.addEventListener("click", enterGameFromStart);
collectConfirmButton.addEventListener("click", collectKey);
collectCancelButton.addEventListener("click", closeKeyCollectPanel);
flashlightConfirmButton.addEventListener("click", collectFlashlight);
flashlightCancelButton.addEventListener("click", closeFlashlightCollectPanel);
flashlightInventorySlot?.addEventListener("click", toggleFlashlightBeam);
batteryConfirmButton.addEventListener("click", collectBattery);
batteryCancelButton.addEventListener("click", closeBatteryCollectPanel);
safeOverlay.addEventListener("pointerdown", (event) => {
  event.stopPropagation();
});
safeUnlockButton.addEventListener("click", tryUnlockSafe);
finalSwitchOverlay.addEventListener("pointerdown", (event) => {
  event.stopPropagation();
});
finalSwitchButton.addEventListener("click", activateOfficeDoorHotspot);
sceneOneHintCloseButton.addEventListener("click", closeSceneOneHint);
sceneTwoHintCloseButton.addEventListener("click", closeSceneTwoHint);
sceneThreeHintCloseButton.addEventListener("click", closeSceneThreeHint);
clockCloseButton.addEventListener("click", closeClockOverlay);
accessCardCloseButton.addEventListener("click", closeAccessCardOverlay);
quizOptions.forEach((option) => {
  option.addEventListener("click", handleQuizAnswer);
});

canvas.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    camera.fov = THREE.MathUtils.clamp(camera.fov + event.deltaY * 0.035, 35, 95);
    camera.updateProjectionMatrix();
  },
  { passive: false }
);

fullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await viewer.requestFullscreen();
      return;
    }

    await document.exitFullscreen();
  } catch {
    resize();
  }
});

window.addEventListener("resize", resize);
document.addEventListener("fullscreenchange", resize);

setupSafeDials();
resize();
animate();
