let gameState = "START"; // START, PLAYING, GAMEOVER, WIN
let path;
let neonColor = "#4ed9ff"; // 更柔和的冷藍色，減少藍光刺激
let dangerColor = "#ff8e9d"; // 降低飽和度的珊瑚粉
let animalName = "";

// 新增功能變數
let startTime = 0;
let elapsedTime = 0;
let totalCoins = 0;
let rewardGiven = false; // 確保每關只領一次錢
let trailPoints = []; // 儲存拖尾座標
let maxTrail = 15;
let gears = []; // 儲存障礙物
let coinParticles = []; // 儲存金幣動畫
let currentSkinColor = "#4ed9ff";
let currentPlayerRadius = 7.5; // 預設半徑 (直徑 15)
let shopItems = [
  { name: "基本藍", color: "#4ed9ff", radius: 7.5, price: 0, owned: true },
  { name: "激光粉", color: "#ffb3df", radius: 7.5, price: 50, owned: false },
  { name: "幻影紫", color: "#d1a2ff", radius: 7.5, price: 100, owned: false },
  { name: "黃金電", color: "#ffecb3", radius: 7.5, price: 200, owned: false },
  { name: "縮小小球", color: "#ffffff", radius: 4, price: 300, owned: false }
];
let showShop = false;

function setup() {
  createCanvas(windowWidth, windowHeight);
  initPath();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initPath();
}

function initPath() {
  // 定義遊戲路徑 (使用 Path2D 物件以進行高效碰撞偵測)
  gears = []; 
  coinParticles = [];
  path = new Path2D();
  let animals = ['RABBIT', 'BEAR', 'TIGER'];
  animalName = random(animals);
  
  let w = width;
  let h = height;

  path.moveTo(0, h * 0.5); // 起點

  if (animalName === 'RABBIT') {
    // 兔子路徑：重點在於極長且窄的耳朵
    path.lineTo(w * 0.1, h * 0.5);
    // 左耳
    path.bezierCurveTo(w * 0.15, h * 0.1, w * 0.25, h * 0.1, w * 0.3, h * 0.5);
    // 右耳
    path.bezierCurveTo(w * 0.35, h * 0.05, w * 0.45, h * 0.05, w * 0.5, h * 0.5);
    // 圓身體
    path.quadraticCurveTo(w * 0.7, h * 0.9, w * 0.9, h * 0.5);
    spawnGears([{x: w*0.2, y: h*0.25}, {x: w*0.4, y: h*0.2}, {x: w*0.7, y: h*0.7}]);
    // 修正：齒輪現在放在耳朵弧線的正下方，玩家必須從齒輪上方繞過狹窄的耳尖
    spawnGears([{x: w*0.2, y: h*0.4}, {x: w*0.4, y: h*0.4}, {x: w*0.7, y: h*0.6}]);
  } 
  else if (animalName === 'BEAR') {
    // 熊路徑：圓形耳朵與寬大的頭部轉折
    path.lineTo(w * 0.15, h * 0.5);
    // 左耳 (圓)
    path.arc(w * 0.25, h * 0.3, w * 0.05, PI, 0); 
    path.lineTo(w * 0.4, h * 0.3);
    // 右耳 (圓)
    path.arc(w * 0.5, h * 0.3, w * 0.05, PI, 0);
    path.lineTo(w * 0.6, h * 0.5);
    // 大臉底部
    path.bezierCurveTo(w * 0.7, h * 0.8, w * 0.8, h * 0.8, w * 0.9, h * 0.5);
    spawnGears([{x: w*0.25, y: h*0.3}, {x: w*0.5, y: h*0.3}, {x: w*0.75, y: h*0.6}]);
    // 修正：齒輪放在圓形耳朵的中心點，玩家必須貼著圓弧走，否則會撞到中間的齒輪核心
    spawnGears([{x: w*0.25, y: h*0.3}, {x: w*0.5, y: h*0.3}, {x: w*0.75, y: h*0.7}]);
  } 
  else if (animalName === 'TIGER') {
    // 老虎路徑：鋸齒狀與波浪尾巴
    path.lineTo(w * 0.1, h * 0.5);
    // 尖耳朵
    path.lineTo(w * 0.2, h * 0.2);
    path.lineTo(w * 0.3, h * 0.5);
    path.lineTo(w * 0.4, h * 0.2);
    path.lineTo(w * 0.5, h * 0.5);
    // 波浪尾巴 (連續曲線)
    path.bezierCurveTo(w * 0.6, h * 0.2, w * 0.7, h * 0.8, w * 0.8, h * 0.5);
    path.bezierCurveTo(w * 0.85, h * 0.3, w * 0.95, h * 0.7, w * 1.0, h * 0.5);
    spawnGears([{x: w*0.2, y: h*0.35}, {x: w*0.4, y: h*0.35}, {x: w*0.65, y: h*0.4}]);
    // 修正：齒輪放在三角形耳朵的「谷底」，玩家必須在兩個尖端之間精確滑動
    spawnGears([{x: w*0.3, y: h*0.35}, {x: w*0.65, y: h*0.4}, {x: w*0.9, y: h*0.6}]);
  }

  path.lineTo(w, h * 0.5); // 終點
}

function spawnGears(locations) {
  for(let loc of locations) {
    gears.push(new Gear(loc.x, loc.y, random(25, 45), random(0.02, 0.05)));
  }
}

function draw() {
  background(13, 13, 26);
  
  // 繪製背景軌道 (牆壁感)
  noFill();
  strokeJoin(ROUND);
  strokeCap(ROUND);
  
  // 1. 繪製外層陰影/邊界
  drawingContext.shadowBlur = 5;
  drawingContext.shadowColor = "rgba(0,0,0,0.5)";
  stroke(40, 40, 60);
  strokeWeight(45); // 稍微縮減寬度提高難度
  drawingContext.stroke(path);

  // 2. 繪製內部安全路徑
  stroke(20, 20, 40);
  strokeWeight(35); // 寬度從 50 降到 35，容錯率更低
  drawingContext.stroke(path);

  // 3. 繪製中心霓虹導線
  stroke(gameState === "PLAYING" ? neonColor : "#444");
  strokeWeight(2);
  drawingContext.setLineDash([10, 10]); // 虛線效果增加科技感
  drawingContext.stroke(path);
  drawingContext.setLineDash([]); // 恢復實線

  // 繪製起點與終點明確區域
  drawZones();

  // 繪製障礙物
  for(let g of gears) {
    g.update();
    g.draw();
  }

  if (gameState === "PLAYING") {
    updateGame();
    drawTimer();
  } else if (showShop) {
    drawShop();
  } else {
    drawMenu();
  }

  drawUI(); // 顯示金幣

  // 繪製金幣動畫
  for(let i = coinParticles.length-1; i >= 0; i--) {
    coinParticles[i].update();
    coinParticles[i].draw();
    if(coinParticles[i].lifespan <= 0) coinParticles.splice(i, 1);
  }

  // 繪製玩家游標 (發光球體)
  drawPlayer();
}

function drawZones() {
  push();
  noStroke();
  // 起點區
  fill(78, 217, 255, 40);
  rect(0, height * 0.5 - 40, 60, 80, 0, 10, 10, 0);
  fill(220, 220, 230, 150);
  textSize(12);
  textAlign(LEFT, CENTER);
  text("START", 5, height * 0.5);

  // 終點區
  fill(100, 255, 180, 40);
  rect(width - 60, height * 0.5 - 40, 60, 80, 10, 0, 0, 10);
  fill(220, 220, 230, 150);
  textAlign(RIGHT, CENTER);
  text("GOAL", width - 5, height * 0.5);
  pop();
}

function updateGame() {
  elapsedTime = (millis() - startTime) / 1000;
  
  // 紀錄拖尾
  trailPoints.push({x: mouseX, y: mouseY});
  if (trailPoints.length > maxTrail) trailPoints.shift();

  // 碰撞偵測：若球體變小，則容許的中心點偏移範圍變大
  let difficultyBuffer = (7.5 - currentPlayerRadius) * 2;
  drawingContext.lineWidth = 35 + difficultyBuffer; 
  if (!drawingContext.isPointInStroke(path, mouseX, mouseY)) {
    gameState = "GAMEOVER";
    trailPoints = [];
  }
  
  // 齒輪碰撞偵測
  for(let g of gears) {
    if(g.checkCollision(mouseX, mouseY)) {
      gameState = "GAMEOVER";
      trailPoints = [];
    }
  }

  if (mouseX > width - 30 && !rewardGiven) {
    gameState = "WIN";
    totalCoins += 50; // 通關獎勵 50
    rewardGiven = true;
    triggerWinEffect();
  }
}

function drawPlayer() {
  if (showShop) return;
  
  // 繪製拖尾
  noFill();
  for(let i = 0; i < trailPoints.length; i++) {
    let alpha = map(i, 0, trailPoints.length, 0, 150);
    stroke(currentSkinColor + hex(alpha, 2));
    strokeWeight(map(i, 0, trailPoints.length, 2, currentPlayerRadius * 1.2));
    point(trailPoints[i].x, trailPoints[i].y);
  }

  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = gameState === "GAMEOVER" ? dangerColor : currentSkinColor;
  fill(gameState === "GAMEOVER" ? dangerColor : currentSkinColor);
  noStroke();
  ellipse(mouseX, mouseY, currentPlayerRadius * 2, currentPlayerRadius * 2);
  drawingContext.shadowBlur = 0;
}

function drawMenu() {
  push();
  noStroke(); // 移除文字邊框，避免字體看起來太過密集刺眼
  fill(220, 220, 230); // 改用霧白色，降低對比度
  textAlign(CENTER, CENTER);
  
  let title = gameState;
  if (gameState === "START") title = `NEON ${animalName}`;
  if (gameState === "WIN") title = "恭喜通關！";
  if (gameState === "GAMEOVER") title = "挑戰失敗";

  textSize(36);
  text(title, width / 2, height / 2 - 60);
  
  if (gameState === "WIN") {
    textSize(18);
    fill(160, 160, 180);
    text(`完成時間: ${elapsedTime.toFixed(2)}s | 獲得金幣: +50`, width / 2, height / 2 - 10);
    
    // 獨立的下一關按鈕
    fill(60, 70, 100);
    rect(width / 2 - 80, height / 2 + 40, 160, 45, 10);
    fill(255);
    textSize(20);
    text("挑戰下一關", width / 2, height / 2 + 62);
  } else {
    textSize(16);
    fill(160, 160, 180);
    text(gameState === "START" ? "準備好了嗎？點擊畫面開始" : "別灰心，再試一次吧！", width / 2, height / 2 + 20);
  }
  pop();
}

function drawTimer() {
  push();
  noStroke();
  fill(220, 220, 230, 150);
  textAlign(CENTER, TOP);
  textSize(24);
  text(`${elapsedTime.toFixed(2)}s`, width / 2, 30);
  pop();
}

function drawUI() {
  push();
  noStroke();
  fill(255, 215, 0); // 金色
  textAlign(LEFT, TOP);
  textSize(18);
  text(`💰 ${totalCoins}`, 25, 25);

  // 右上角商店按鈕
  fill(40, 45, 70);
  rect(width - 110, 20, 90, 35, 8);
  fill(220, 230, 255);
  textAlign(CENTER, CENTER);
  textSize(14);
  text("🛒 商店", width - 65, 37);
  pop();
}

function triggerWinEffect() {
  for(let i=0; i<15; i++) {
    coinParticles.push(new CoinParticle(width-30, height*0.5));
  }
}

function drawShop() {
  background(13, 13, 26, 230);
  fill(200, 210, 230);
  textAlign(CENTER, TOP);
  textSize(32);
  text("急急棒商店", width / 2, 100);
  
  for (let i = 0; i < shopItems.length; i++) {
    let item = shopItems[i];
    let y = 200 + i * 70;
    
    fill(35, 40, 65);
    rect(width / 2 - 150, y, 300, 50, 10);
    
    fill(item.color);
    ellipse(width / 2 - 120, y + 25, 20, 20);
    
    fill(210, 210, 220);
    textAlign(LEFT, CENTER);
    textSize(18);
    text(item.name, width / 2 - 80, y + 25);
    
    textAlign(RIGHT, CENTER);
    let status = item.owned ? "已擁有" : `${item.price} G`;
    text(status, width / 2 + 130, y + 25);
  }
  
  fill(dangerColor);
  textAlign(CENTER);
  text("點擊空白處退出商店", width / 2, height - 100);
}

function mousePressed() {
  // 商店點擊邏輯
  if (showShop) {
    for (let i = 0; i < shopItems.length; i++) {
      let y = 200 + i * 70;
      if (mouseX > width / 2 - 150 && mouseX < width / 2 + 150 && mouseY > y && mouseY < y + 50) {
        let item = shopItems[i];
        if (item.owned) {
          currentSkinColor = item.color;
          currentPlayerRadius = item.radius;
        } else if (totalCoins >= item.price) {
          totalCoins -= item.price;
          item.owned = true;
          currentSkinColor = item.color;
          currentPlayerRadius = item.radius;
        }
        return;
      }
    }
    showShop = false;
    return;
  }

  // 點擊右上角商店按鈕
  if (mouseX > width - 110 && mouseX < width - 20 && mouseY > 20 && mouseY < 55) {
    showShop = true;
    return;
  }

  // 贏球時點擊「下一關」按鈕的範圍判定
  if (gameState === "WIN") {
    if (mouseX > width/2 - 80 && mouseX < width/2 + 80 && mouseY > height/2 + 40 && mouseY < height/2 + 85) {
      rewardGiven = false;
      initPath();
      startTime = millis();
      gameState = "PLAYING";
    }
    return;
  }

  if (gameState !== "PLAYING") {
    rewardGiven = false;
    initPath(); // 每次點擊重新開始時都更換圖案
    startTime = millis();
    elapsedTime = 0;
    gameState = "PLAYING";
  }
}

class Gear {
  constructor(x, y, r, speed) {
    this.x = x; this.y = y; this.r = r;
    this.angle = 0; this.speed = speed;
  }
  update() { this.angle += this.speed; }
  draw() {
    push();
    translate(this.x, this.y);
    rotate(this.angle);
    stroke(dangerColor);
    strokeWeight(2);
    noFill();
    beginShape();
    for (let i = 0; i < TWO_PI; i += PI/8) {
      let rad = (i % (PI/4) < PI/8) ? this.r : this.r * 1.3;
      vertex(cos(i) * rad, sin(i) * rad);
    }
    endShape(CLOSE);
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = dangerColor;
    ellipse(0, 0, this.r * 0.5);
    pop();
  }
  checkCollision(mx, my) {
    return dist(mx, my, this.x, this.y) < this.r + currentPlayerRadius;
  }
}

class CoinParticle {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 8));
    this.gravity = 0.2;
    this.lifespan = 255;
  }
  update() {
    this.vel.y += this.gravity;
    this.pos.add(this.vel);
    this.lifespan -= 4;
  }
  draw() {
    push();
    noStroke();
    fill(255, 215, 0, this.lifespan);
    ellipse(this.pos.x, this.pos.y, 12, 12);
    // 金幣亮點
    fill(255, 255, 255, this.lifespan * 0.5);
    ellipse(this.pos.x - 2, this.pos.y - 2, 4, 4);
    pop();
  }
}

