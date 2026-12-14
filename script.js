let audioCtx;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playSonarSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.8);

  gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.2);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 1.2);
}

function playSuccessSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [523.25, 659.25, 1046.50].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.1);
    gain.gain.setValueAtTime(0.2, now + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.1);
    osc.stop(now + i * 0.1 + 0.3);
  });
}

function playErrorSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [150, 140].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + i * 0.2);
    gain.gain.setValueAtTime(0.25, now + i * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + i * 0.2);
    osc.stop(now + i * 0.2 + 0.18);
  });
}

function playWarningBeep() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(880, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
}

// ==========================================
// 2. クイズ＆謎解きデータ
// ==========================================
const quizData = [
  {
    type: "choice",
    system: "【ロック区画 1/15：バラストタンク制御室】",
    q: "潜水艦が浮上するために、タンク内の海水を排出して増やすものは？",
    choices: ["浮力", "水圧", "重力", "推進力"],
    answer: 0
  },
  {
    type: "input",
    system: "【ロック区画 2/15：第2隔壁パスワードロック】",
    q: "隔壁がロックされている。艦内の「工具箱」の中に整備士が残した暗証番号のメモがあるはずだ。4桁の数字を入力せよ。",
    answer: "4829",
    placeholder: "4桁の数字"
  },
  {
    type: "choice",
    system: "【ロック区画 3/15：ソナー探査システム】",
    q: "「ソナー発信」を行い、海中に反応した座標（X-Y）を確認して進路を選択せよ！",
    choices: ["座標 X:12 - Y:88", "座標 X:45 - Y:19", "座標 X:77 - Y:30", "座標 X:91 - Y:04"],
    answer: 1
  },
  {
    type: "choice",
    system: "【ロック区画 4/15：ソナー音響解析室】",
    q: "潜水艦が自ら音波を発信し、その反響音で目標を探知する方式を何という？",
    choices: ["パッシブソナー", "アクティブソナー", "ステルスソナー", "ドップラーレーダー"],
    answer: 1
  },
  {
    type: "choice",
    system: "【ロック区画 5/15：隠密航行システム】",
    q: "逆に、自らは音を出さず、周囲の船や生物が発する音だけを聞き取るソナー方式は？",
    choices: ["アクティブソナー", "パッシブソナー", "エコーロケーション", "超音波スキャナー"],
    answer: 1
  },
  {
    type: "choice",
    isFatal: true, // ← 間違えると即ゲームオーバー！
    system: "【緊急ロック区画：浅瀬航行ナビゲーション】",
    q: "【絶対に間違えるな！】水深の浅い海域での作戦行動に向いている潜水艦はどっち？",
    choices: ["原子力潜水艦", "ディーゼル艦"],
    answer: 1
  },
  {
    type: "input",
    system: "【ロック区画 6/15：水圧調整バルブ】",
    q: "水深10mごとに水圧は約1気圧増える。水深1,500mの外部水圧は約何気圧？数字のみで入力せよ。",
    answer: "150",
    placeholder: "半角数字"
  },
  {
    type: "choice",
    system: "【ロック区画 7/15：緊急酸素供給システム】",
    q: "緊急時の手動操作コードが分からない。「緊急マニュアル」を確認し、正しい手順を実行せよ。",
    choices: ["赤レバーを引く", "青バルブを2回回す", "黄色スイッチを押す", "緑の計器を叩く"],
    answer: 2
  },
  {
    type: "choice",
    system: "【ロック区画 8/15：潜望鏡（ペリスコープ）制御】",
    q: "潜望鏡の内部で光を屈折させて海上の映像を下に届けるために使われている光学部品は？",
    choices: ["プリズム（鏡）", "光ファイバー", "凸レンズのみ", "偏光フィルター"],
    answer: 0
  },
  {
    type: "choice",
    system: "【ロック区画 9/15：深海環境センサー】",
    q: "太陽の光がほとんど届かず、生物発光する深海魚が多く生息する水深200m〜1,000mの層を何という？",
    choices: ["表層（有光層）", "中深層（トワイライトゾーン）", "超深海帯", "大陸棚"],
    answer: 1
  },
  {
    type: "choice",
    system: "【ロック区画 10/15：船体構造モニター】",
    q: "潜水艦の船体構造で、強い水圧に耐える内側の殻と、水の抵抗を減らす外側の殻の二重になっている構造は？",
    choices: ["単殻式", "複殻式", "装甲式", "気密式"],
    answer: 1
  },
  {
    type: "choice",
    system: "【ロック区画 11/15：姿勢制御フィン（潜舵）】",
    q: "潜水艦が水中で機首を上下に傾けて潜航・浮上するために使う翼のような装置を何という？",
    choices: ["潜舵（せんだ）", "方向舵", "スクリュー", "スタビライザー"],
    answer: 0
  },
  {
    type: "choice",
    system: "【ロック区画 12/15：通信ブイ制御室】",
    q: "水中では電波がほとんど届かないため、潜航中の潜水艦が遠距離通信に使う特殊な電波は？",
    choices: ["超長波（VLF）", "赤外線", "マイクロ波", "可視光線"],
    answer: 0
  },
  {
    type: "multi",
    isFatal: true, // ← 間違えると即ゲームオーバー！
    system: "【緊急ロック区画：メインバラストタンク制御弁】",
    q: "【絶対に間違えるな！】潜水艦が潜航・浮上する際、バラストタンクの空気と海水を出し入れする『2つの重要な開口部・弁』をすべて選べ！",
    choices: ["ベント弁", "フラッドホール", "シュノーケル", "潜望鏡筒"],
    answers: [0, 1] // ← 0番（ベント弁）と1番（フラッドホール）の2つが正解
  },
  {
    type: "input",
    system: "【ロック区画 13/15：ソナー座標暗号ロック】",
    q: "「ソナー発信」で確認できる反応座標の数字『45』と『19』を足した数を入力せよ。",
    answer: "64",
    placeholder: "半角数字"
  },
  {
    type: "choice",
    system: "【ロック区画 14/15：海図ナビゲーション】",
    q: "世界で最も深い海溝として知られ、水深約10,900mに達する場所は？",
    choices: ["日本海溝", "マリアナ海溝", "フィリピン海溝", "トンガ海溝"],
    answer: 1
  },
  {
    type: "input",
    system: "【ロック区画 15/15：メインハッチ最終ロック】",
    q: "最終ロック解除キー：工具箱のメモの数字「4829」の【最初の数字】と【最後の数字】を足した数は？",
    answer: "13",
    placeholder: "半角数字"
  }
];

// ==========================================
// 3. ゲーム進行・ギミック処理
// ==========================================
let currentDepth = 3000;
let oxygen = 100;
let currentStep = 0;
let timer;
let sonarTimer;

const depthEl = document.getElementById('depth');
const oxygenEl = document.getElementById('oxygen');
const oxygenBox = document.getElementById('oxygen-box');
const logEl = document.getElementById('log');

function startGame() {
  initAudio();
  playSonarSound();
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  loadQuestion();

   // 常に少しずつ泡が昇る演出を開始（0.6秒ごとに1個）
  setInterval(() => createBubble(false), 600);

  // 魚の演出（開始直後に1匹出し、その後3.5秒ごとに新しい魚を泳がせる）
  spawnFish();
  setInterval(() => spawnFish(), 3500);

  timer = setInterval(() => {
   oxygen--;
    updateStatus();
    if (oxygen <= 25 && oxygen > 0) {
      playWarningBeep();
    }
    if (oxygen <= 0) {
      endGame(false);
    }
  }, 2500); // ← 1800 から 2500 に変更すると少し余裕が出ます
  sonarTimer = setInterval(() => {
    playSonarSound();
  }, 8000);
}

function addLog(msg, color = '#88ffdd') {
  const div = document.createElement('div');
  div.textContent = '> ' + msg;
  div.style.color = color;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

function inspectToolbox() {
  playSuccessSound();
  addLog("【工具箱】油まみれのメモを発見！『隔壁解除コード：4829』と書かれている。", "#ffcc00");
}

function pingSonar() {
  playSonarSound();
  const blip = document.getElementById('sonar-blip');
  blip.classList.remove('hidden');
  addLog("【ソナー反応】前方に安全航路を確認！反応座標：『X:45 - Y:19』", "#00ffcc");
}

function inspectManual() {
  playSuccessSound();
  addLog("【緊急マニュアル】『酸素系統の異常時は、迷わず黄色スイッチを押すこと』と記載がある。", "#ffcc00");
}

function updateStatus() {
  depthEl.textContent = currentDepth;
  oxygenEl.textContent = Math.max(0, oxygen);
  if (oxygen <= 25) {
    oxygenBox.classList.add('danger');
  } else {
    oxygenBox.classList.remove('danger');
  }

    // 水深に応じた背景色の変化（3000m:漆黒 → 0m:太陽の光が差す海面）
  updateBackgroundByDepth(currentDepth);
}

// 水深に応じた背景グラデーション設定
function updateBackgroundByDepth(depth) {
  let bgStyle = "";
  if (depth >= 2500) {
    // 3000m〜2500m：光が一切届かない深海
    bgStyle = "linear-gradient(to bottom, #01050a, #020b14)";
  } else if (depth >= 2000) {
    // 2000m：わずかに青みが出る深海
    bgStyle = "linear-gradient(to bottom, #031326, #010811)";
  } else if (depth >= 1500) {
    // 1500m：深い紺色
    bgStyle = "linear-gradient(to bottom, #062140, #021020)";
  } else if (depth >= 1000) {
    // 1000m：中深層（青い海の色が見え始める）
    bgStyle = "linear-gradient(to bottom, #0b3968, #041930)";
  } else if (depth >= 500) {
    // 500m：太陽の光が薄く届く層
    bgStyle = "linear-gradient(to bottom, #145c9e, #08294a)";
  } else {
    // 0m（海上脱出成功！）：明るい水面と空の輝き
    bgStyle = "linear-gradient(to bottom, #4facfe, #00f2fe)";
  }
  document.body.style.background = bgStyle;
}

function loadQuestion() {
  const data = quizData[currentStep];
  document.getElementById('system-name').textContent = data.system;
  document.getElementById('question').textContent = data.q;

  const answerArea = document.getElementById('answer-area');
  answerArea.innerHTML = '';

  if (data.type === "choice") {
    const grid = document.createElement('div');
    grid.className = 'choices';
    data.choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.textContent = choice;
      btn.addEventListener('click', () => checkChoice(index));
      grid.appendChild(btn);
    });
    answerArea.appendChild(grid);
  } else if (data.type === "input") {
    const group = document.createElement('div');
    group.className = 'input-group';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'code-input';
    input.placeholder = data.placeholder || '入力';
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') checkInput();
    });

    const submitBtn = document.createElement('button');
    submitBtn.textContent = '解除実行';
    submitBtn.addEventListener('click', checkInput);

    group.appendChild(input);
    group.appendChild(submitBtn);
    answerArea.appendChild(group);
    setTimeout(() => input.focus(), 100);
  }
}

function checkChoice(selectedIndex) {
  const data = quizData[currentStep];
  if (selectedIndex === data.answer) {
    handleCorrect();
  } else {
    handleWrong();
  }
}

function checkInput() {
  const data = quizData[currentStep];
  const userVal = document.getElementById('code-input').value.trim();
  if (userVal === data.answer) {
    handleCorrect();
  } else {
    handleWrong();
  }
}

function handleCorrect() {
  playSuccessSound();
  spawnBubbleBurst(25);
   showRiseAlert(); // ← 正解時に「🚀 浮き上がれ！」を表示！
   currentStep++;

  // 問題数に応じて残り水深を自動計算（最後の問題で必ず 0m になる）
  const maxDepth = 3000;
  currentDepth = Math.round(maxDepth * (1 - currentStep / quizData.length));

  addLog("ロック解除成功！バラスト排水、水深 " + currentDepth + "m へ浮上。", "#00ffcc");
  updateStatus();

  if (currentStep >= quizData.length || currentDepth <= 0) {
    currentDepth = 0;
    updateStatus();
    endGame(true);
  } else {
    loadQuestion();
  }
}

function handleWrong() {
  playErrorSound();
  oxygen -= 15;
  addLog("警告：認証エラー！システム負荷により酸素が15%減少！", "#ff3366");
  updateStatus();
  if (oxygen <= 0) {
    endGame(false);
  }
}

function endGame(isClear) {
  clearInterval(timer);
  clearInterval(sonarTimer);
  document.getElementById('game-screen').classList.add('hidden');
  const resultScreen = document.getElementById('result-screen');
  resultScreen.classList.remove('hidden');

  if (isClear) {
    playSuccessSound();
    // 空の高さにいる魚をリセットし、すぐに海面下に3匹泳がせる
    if (fishContainer) {
      fishContainer.innerHTML = '';
      spawnFish();
      setTimeout(() => spawnFish(), 800);
      setTimeout(() => spawnFish(), 1600);
    }

    // 水深0m到達：陸地と太陽の景色を表示する
    document.getElementById('surface-scene').classList.remove('hidden');
    if (bubbleContainer) bubbleContainer.classList.add('hidden');

    document.getElementById('result-title').textContent = "🎉 緊急浮上成功！陸地を発見！";
    document.getElementById('result-message').textContent = "残り酸素 " + oxygen + "% で海上への生還を果たしました！";
  } else {
    playErrorSound();
    document.getElementById('result-title').textContent = "💀 酸素枯渇…脱出失敗";
    document.getElementById('result-title').style.color = "#ff3366";
    document.getElementById('result-message').textContent = "水深 " + currentDepth + "m 地点で通信が途絶えました。";
  }
}

// ==========================================
// 4. ボタンのイベント登録
// ==========================================
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('retry-btn').addEventListener('click', () => location.reload());
document.getElementById('sonar-disc').addEventListener('click', pingSonar);
document.getElementById('btn-toolbox').addEventListener('click', inspectToolbox);
document.getElementById('btn-sonar').addEventListener('click', pingSonar);
document.getElementById('btn-manual').addEventListener('click', inspectManual);

// ==========================================
// 5. 泡（バブル）アニメーション生成
// ==========================================
const bubbleContainer = document.getElementById('bubble-container');

function createBubble(isBurst = false) {
  if (!bubbleContainer) return;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';

  const size = isBurst ? (Math.random() * 18 + 8) : (Math.random() * 12 + 4);
  bubble.style.width = size + 'px';
  bubble.style.height = size + 'px';
  bubble.style.left = (Math.random() * 100) + 'vw';

  const duration = isBurst ? (Math.random() * 1.5 + 1.5) : (Math.random() * 4 + 4);
  bubble.style.animationDuration = duration + 's';

  bubbleContainer.appendChild(bubble);

  setTimeout(() => {
    bubble.remove();
  }, duration * 1000);
}

function spawnBubbleBurst(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      createBubble(true);
    }, i * 40);
  }
}

// ==========================================
// 6. 水深に応じた海洋生物アニメーション
// ==========================================
const fishContainer = document.getElementById('fish-container');

function getCreaturesByDepth(depth) {
  if (depth >= 2500) {
    return ["🦑", "🪼", "🦠"];
  } else if (depth >= 1500) {
    return ["🐡", "🐙", "🦑", "🪼"];
  } else if (depth >= 1000) {
    return ["🐟", "🦈", "🐢"];
  } else if (depth >= 500) {
    return ["🐬", "🐋", "🦈", "🐠"];
  } else {
    return ["🐠", "🐡", "🐬", "🐳", "🐢"];
  }
}

function spawnFish() {
  if (!fishContainer) return;

  const creatures = getCreaturesByDepth(currentDepth);
  const emoji = creatures[Math.floor(Math.random() * creatures.length)];

  const fish = document.createElement('div');
  fish.className = 'fish';
  fish.textContent = emoji;

  const size = Math.random() * 35 + 25;
  fish.style.fontSize = size + 'px';

  // 水深0m（海上シーン）のときは下の海面エリア（72vh〜90vh）だけを泳がせる
  if (currentDepth <= 0) {
    fish.style.top = (Math.random() * 18 + 72) + 'vh';
    fish.style.opacity = "0.85"; // 海の中ではっきり見えるように透明度を調整
  } else {
    fish.style.top = (Math.random() * 80 + 10) + 'vh';
  }

  if (currentDepth >= 1500) {
    fish.style.filter = "brightness(0.6) drop-shadow(0 0 10px #00ffcc)";
  }

  const goRight = Math.random() > 0.5;
  const duration = Math.random() * 8 + 10;
  fish.style.animationName = goRight ? 'swimRight' : 'swimLeft';
  fish.style.animationDuration = duration + 's';

  fishContainer.appendChild(fish);

  setTimeout(() => {
    fish.remove();
  }, duration * 1000);
}

function loadQuestion() {
  const data = quizData[currentStep];
  const quizArea = document.querySelector('.quiz-area');
  document.getElementById('system-name').textContent = data.system;

  // 一発アウト問題（isFatal: true）のときは赤い警告枠とバッジを表示
  if (data.isFatal) {
    quizArea.classList.add('fatal-alert');
    document.getElementById('question').innerHTML =
      '<div class="fatal-badge">⚠️ 警告：ミス厳禁（不正解で即座に船体大破）</div><br>' + data.q;
  } else {
    quizArea.classList.remove('fatal-alert');
    document.getElementById('question').textContent = data.q;
  }

  const answerArea = document.getElementById('answer-area');
  answerArea.innerHTML = '';

  if (data.type === "choice") {
    // 通常の4択・2択
    const grid = document.createElement('div');
    grid.className = 'choices';
    data.choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.textContent = choice;
      btn.addEventListener('click', () => checkChoice(index));
      grid.appendChild(btn);
    });
    answerArea.appendChild(grid);

  } else if (data.type === "multi") {
    // 複数選択（2つ選ぶ問題）
    const grid = document.createElement('div');
    grid.className = 'choices';
    let selectedIndices = [];

    data.choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.textContent = choice;
      btn.addEventListener('click', () => {
        if (selectedIndices.includes(index)) {
          selectedIndices = selectedIndices.filter(i => i !== index);
          btn.classList.remove('choice-selected');
        } else {
          selectedIndices.push(index);
          btn.classList.add('choice-selected');
        }
      });
      grid.appendChild(btn);
    });

    const submitBtn = document.createElement('button');
    submitBtn.textContent = '選択した2つで解除実行';
    submitBtn.className = 'multi-submit-btn';
    submitBtn.addEventListener('click', () => checkMulti(selectedIndices));

    answerArea.appendChild(grid);
    answerArea.appendChild(submitBtn);

  } else if (data.type === "input") {
    // テキスト・数字入力
    const group = document.createElement('div');
    group.className = 'input-group';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'code-input';
    input.placeholder = data.placeholder || '入力';
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') checkInput();
    });

    const submitBtn = document.createElement('button');
    submitBtn.textContent = '解除実行';
    submitBtn.addEventListener('click', checkInput);

    group.appendChild(input);
    group.appendChild(submitBtn);
    answerArea.appendChild(group);
    setTimeout(() => input.focus(), 100);
  }
}

// 複数選択（2つ選ぶ問題）の判定
function checkMulti(selectedIndices) {
  const data = quizData[currentStep];
  const sortedSelected = [...selectedIndices].sort().toString();
  const sortedAnswers = [...data.answers].sort().toString();

  if (sortedSelected === sortedAnswers) {
    handleCorrect();
  } else {
    handleWrong();
  }
}

// 不正解時の共通処理（一発アウト判定を追加）
function handleWrong() {
  playErrorSound();
  const data = quizData[currentStep];

  if (data.isFatal) {
    // 絶対に間違えてはいけない問題でミスした場合
    oxygen = 0;
    updateStatus();
    addLog("致命的エラー：重要システムの誤操作により船体が大破！", "#ff3366");
    endGame(false);
    return;
  }

  oxygen -= 15;
  addLog("警告：認証エラー！システム負荷により酸素が15%減少！", "#ff3366");
  updateStatus();
  if (oxygen <= 0) {
    endGame(false);
  }
}

// ==========================================
// 7. 正解時の「浮き上がれ！」アラート表示
// ==========================================
let alertTimeout;

function showRiseAlert() {
  const alertEl = document.getElementById('rise-alert');
  if (!alertEl) return;

  // 連続正解したときもアニメーションが最初から再生されるようにリセット
  alertEl.classList.remove('hidden');
  alertEl.style.animation = 'none';
  alertEl.offsetHeight; // 再描画を強制
  alertEl.style.animation = '';

  clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    alertEl.classList.add('hidden');
  }, 1200);
}
