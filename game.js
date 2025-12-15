const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');


// --- Assets ---
const sonicImg = new Image();
sonicImg.src = 'assets/sonic.png';


const tileImg = new Image();
tileImg.src = 'assets/tiles.png';


// --- Constants (Genesis-feel physics) ---
const GRAVITY = 0.5;
const ACCEL = 0.4;
const DECEL = 0.25;
const FRICTION = 0.15;
const MAX_SPEED = 9;
const JUMP = -11;


// --- Player ---
const sonic = {
x: 120,
y: 200,
vx: 0,
vy: 0,w: 48,
h: 48,
onGround: false,
rolling: false,
frame: 0,
frameTimer: 0
};


// --- Camera ---
const camera = { x: 0 };


// --- Input ---
const keys = {};
addEventListener('keydown', e => keys[e.code] = true);
addEventListener('keyup', e => keys[e.code] = false);


// --- Simple Tilemap (Green Hill style) ---
const TILE = 48;
const map = [
'........................................',
'........................................',
'........................................',
'........................................',
'...............###......................',
'..............#####.....................',
'########################################'
];
function updatePlayer() {
// Acceleration
if (keys['ArrowRight']) sonic.vx += ACCEL;
else if (keys['ArrowLeft']) sonic.vx -= ACCEL;
else sonic.vx *= sonic.onGround ? (1 - FRICTION) : 1;


sonic.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, sonic.vx));


// Rolling
sonic.rolling = keys['ArrowDown'] && sonic.onGround && Math.abs(sonic.vx) > 1;


// Jump
if (keys['Space'] && sonic.onGround) {
sonic.vy = JUMP;
sonic.onGround = false;
}


// Gravity
sonic.vy += GRAVITY;


sonic.x += sonic.vx;
sonic.y += sonic.vy;


// Ground collision
sonic.onGround = false;
map.forEach((row, y) => {
[...row].forEach((tile, x) => {
if (tile === '#') {
const tx = x * TILE;
const ty = y * TILE;
if (
sonic.x < tx + TILE &&
sonic.x + sonic.w > tx &&
sonic.y + sonic.h > ty &&
sonic.y + sonic.h < ty + TILE + sonic.vy
) {sonic.y = ty - sonic.h;
sonic.vy = 0;
sonic.onGround = true;
}
}
});
});


// Camera follow
camera.x += ((sonic.x - 300) - camera.x) * 0.1;
}


function drawMap() {
map.forEach((row, y) => {
[...row].forEach((tile, x) => {
if (tile === '#') {
ctx.drawImage(tileImg, 0, 0, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
}
});
});
}


function drawSonic() {
let frameX = 0;
if (!sonic.onGround) frameX = 3;
else if (sonic.rolling) frameX = 2;
else if (Math.abs(sonic.vx) > 1) frameX = 1;


ctx.drawImage(sonicImg, frameX * 48, 0, 48, 48,
sonic.x, sonic.y, 48, 48);
}


function loop() {
ctx.clearRect(0, 0, canvas.width, canvas.height);


updatePlayer();


ctx.save();
ctx.translate(-camera.x, 0);


drawMap();
drawSonic();


ctx.restore();


requestAnimationFrame(loop);
}


loop();