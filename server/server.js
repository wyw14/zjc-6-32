const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const env = process.env.NODE_ENV || 'development';
require('dotenv').config({ path: path.join(__dirname, `../.env.${env}`) });

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = env === 'production';

const staticDir = isProd
  ? path.join(__dirname, '../dist')
  : path.join(__dirname, '../client');

app.use(cors());
app.use(express.json());

if (!isProd) {
  app.use((req, res, next) => {
    generateClientConfig();
    next();
  });
}

app.use(express.static(staticDir));

function generateClientConfig() {
  const templatePath = path.join(__dirname, '../client/config.template.js');
  const outputPath = path.join(__dirname, '../client/config.js');

  if (fs.existsSync(templatePath)) {
    let template = fs.readFileSync(templatePath, 'utf-8');
    template = template.replace('{{API_BASE_URL}}', process.env.VITE_API_BASE_URL || '/api');
    template = template.replace('{{NODE_ENV}}', env);
    fs.writeFileSync(outputPath, template);
  }
}

const CARD_PAIRS = 8;
let leaderboard = [];

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

app.get('/api/shuffle', (req, res) => {
  const cardIds = [];
  for (let i = 1; i <= CARD_PAIRS; i++) {
    cardIds.push(i, i);
  }
  const shuffled = shuffle(cardIds);
  res.json({ cards: shuffled });
});

app.post('/api/score', (req, res) => {
  const { time, playerName } = req.body;

  if (typeof time !== 'number' || time <= 0) {
    return res.status(400).json({ error: '无效的成绩数据' });
  }

  const entry = {
    id: Date.now(),
    time: time,
    playerName: playerName || '匿名玩家',
    date: new Date().toLocaleString('zh-CN')
  };

  leaderboard.push(entry);
  leaderboard.sort((a, b) => a.time - b.time);
  leaderboard = leaderboard.slice(0, 10);

  const rank = leaderboard.findIndex(e => e.id === entry.id) + 1;

  res.json({
    success: true,
    rank: rank,
    leaderboard: leaderboard
  });
});

app.get('/api/leaderboard', (req, res) => {
  res.json({ leaderboard: leaderboard });
});

app.listen(PORT, () => {
  console.log('========================================');
  console.log('  翻牌配对游戏服务器已启动');
  console.log('========================================');
  console.log(`  环境: ${env}`);
  console.log(`  地址: http://localhost:${PORT}`);
  console.log(`  静态目录: ${staticDir}`);
  console.log('========================================');
});
