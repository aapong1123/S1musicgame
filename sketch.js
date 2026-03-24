let notes = [];
let score = 0;
let gameState = "LOGIN"; 
let userEmail = "";
let song;
let speed = 8;
let hitFlash = 0; 
let bgFlash = 0;
let hitColor = 80;

// --- 核心同步參數 ---
let bpm = 180;        
let offset = 0.2;     
let lastBeatCount = -1;

function preload() {
  song = loadSound('sabre_dance.mp3');
}

function setup() {
  createCanvas(800, 400);
  colorMode(HSB, 360, 100, 100);
  textAlign(CENTER, CENTER);
}

function draw() {
  let bgBrightness = map(bgFlash, 0, 1, 99, 94);
  background(40, 10, bgBrightness); 
  bgFlash = lerp(bgFlash, 0, 0.1); 

  if (gameState === "LOGIN") drawLogin();
  else if (gameState === "START") drawStart();
  else if (gameState === "PLAY") playGame();
  else if (gameState === "END") drawEnd();
}

function drawLogin() {
  fill(0, 80, 80);
  textSize(36);
  stroke(0, 0, 100);
  strokeWeight(3);
  text("🌟 劍舞：音樂節奏評核 🌟", width/2, 100);
  noStroke();
  fill(0, 0, 20);
  textSize(20);
  text("請輸入學校 Email 登入:", width/2, 170);
  fill(0, 0, 100);
  stroke(200, 50, 90);
  rect(width/2 - 160, 190, 320, 50, 15);
  noStroke();
  fill(0, 0, 10);
  text(userEmail + (frameCount % 60 < 30 ? "|" : ""), width/2, 215);
  fill(0, 0, 50);
  text("按 ENTER 登入並開始", width/2, 280);
}

function drawStart() {
  fill(220, 80, 60);
  textSize(38);
  text("Sabre Dance ⚡ 節奏挑戰", width/2, 100);
  drawBtn(1, "🟢 初級模式 (多變基礎節奏)", 120, 200);
  drawBtn(2, "🔴 挑戰模式 (全方位快節奏)", 0, 280);
  fill(0, 0, 40);
  textSize(18);
  text("操作: F (紅球 ❤️) | K (藍球 💙)", width/2, 360);
}

function drawBtn(num, txt, hue, y) {
  fill(hue, 70, 90);
  rect(width/2 - 195, y-25, 390, 55, 15);
  fill(0, 0, 100);
  textSize(22);
  text("按 " + num + ": " + txt, width/2, y);
}

function playGame() {
  stroke(0, 0, 90);
  strokeWeight(12);
  line(0, 200, width, 200);

  noFill();
  strokeWeight(8 + hitFlash * 15);
  let strokeVal = map(hitFlash, 0, 1, hitColor, 60);
  stroke(60, 100, strokeVal); 
  ellipse(100, 200, 90 + hitFlash * 25, 90 + hitFlash * 25);
  hitFlash = lerp(hitFlash, 0, 0.2); 
  hitColor = lerp(hitColor, 80, 0.2);

  if (song.isPlaying()) {
    let currentTime = song.currentTime() + offset; 
    let beatSec = 60 / bpm;
    let currentBeat = floor(currentTime / (beatSec / 2));

    if (currentBeat !== lastBeatCount) {
      lastBeatCount = currentBeat;
      if (currentBeat % 8 === 0) bgFlash = 1; 

      if (shouldSpawn(currentBeat)) {
        let blueProb = (speed === 7) ? 0.3 : 0.45;
        let type = (random() > blueProb) ? 'RED' : 'BLUE';
        notes.push({ x: width, type: type });
      }
    }
  }

  for (let i = notes.length - 1; i >= 0; i--) {
    notes[i].x -= speed;
    noStroke();
    fill(notes[i].type === 'RED' ? 0 : 220, 90, 90);
    ellipse(notes[i].x, 200, 60, 60);
    fill(0, 0, 100, 0.4);
    ellipse(notes[i].x - 12, 188, 18, 18);
    if (notes[i].x < 20) notes.splice(i, 1);
  }

  fill(0, 0, 20);
  textSize(24);
  text("得分: " + score, 720, 50);
  if (song.currentTime() >= song.duration() - 0.5) gameState = "END";
}

function shouldSpawn(beat) {
  // 每 16 個半拍（即 4 小節）換一次節奏型
  let section = floor(beat / 16) % 4;

  if (speed === 7) { 
    // --- 初級優化：多變節奏型 ---
    if (section === 0) return beat % 8 === 0; // 全音符 (慢)
    if (section === 1) return beat % 4 === 0; // 二分音符 (穩)
    if (section === 2) return beat % 2 === 0; // 四分音符 (快)
    return beat % 4 === 0;                    // 回到穩定的二分音符
  } else {
    // --- 挑戰模式 ---
    if (section === 0) return beat % 4 === 0; // 二分
    if (section === 1) return beat % 2 === 0; // 四分
    if (section === 2) return true;           // 八分連打 (最快)
    return beat % 8 === 0;                    // 全音休息
  }
}

function keyPressed() {
  if (gameState === "LOGIN") {
    if (keyCode === ENTER && userEmail.includes("@")) gameState = "START";
    else if (keyCode === BACKSPACE) userEmail = userEmail.slice(0, -1);
    else if (key.length === 1) userEmail += key;
  } else if (gameState === "START") {
    if (key === '1') { speed = 7; gameState = "PLAY"; song.play(); }
    if (key === '2') { speed = 12; gameState = "PLAY"; song.play(); }
  } else if (gameState === "PLAY") {
    checkHit(key.toUpperCase());
  }
}

function checkHit(k) {
  for (let i = 0; i < notes.length; i++) {
    let d = abs(notes[i].x - 100);
    if (d < 50) {
      let isCorrect = (notes[i].type === 'RED' && k === 'F') || 
                      (notes[i].type === 'BLUE' && k === 'K');
      if (isCorrect) {
        score += 100;
        hitFlash = 1; 
        notes.splice(i, 1);
      }
      break;
    }
  }
}

function drawEnd() {
  background(40, 10, 99);
  fill(120, 80, 50);
  textSize(50);
  text("🎉 演出成功！ 🎉", width/2, 140);
  fill(0, 0, 20);
  textSize(28);
  text(userEmail + " 的得分: " + score, width/2, 220);
  text("請截圖交給老師登記成績", width/2, 320);
}