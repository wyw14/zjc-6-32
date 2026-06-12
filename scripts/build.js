const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const env = process.env.NODE_ENV || 'development';
const rootDir = path.join(__dirname, '..');
const envFile = path.join(rootDir, `.env.${env}`);

dotenv.config({ path: envFile });

const clientDir = path.join(rootDir, 'client');
const distDir = path.join(rootDir, 'dist');
const templatePath = path.join(clientDir, 'config.template.js');
const configOutputPath = path.join(clientDir, 'config.js');

function generateConfig() {
  let template = fs.readFileSync(templatePath, 'utf-8');

  template = template.replace('{{API_BASE_URL}}', process.env.VITE_API_BASE_URL || '/api');
  template = template.replace('{{NODE_ENV}}', env);

  fs.writeFileSync(configOutputPath, template);
  console.log(`✓ 已生成 config.js (环境: ${env})`);
}

function build() {
  console.log(`\n开始构建 - 环境: ${env}\n`);

  generateConfig();

  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  const filesToCopy = ['index.html', 'style.css', 'game.js', 'config.js'];

  filesToCopy.forEach(file => {
    const src = path.join(clientDir, file);
    const dest = path.join(distDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      console.log(`✓ 复制: ${file}`);
    }
  });

  console.log('\n✓ 构建完成! 产物在 dist/ 目录\n');
}

const command = process.argv[2];

if (command === 'config') {
  generateConfig();
} else if (command === 'build') {
  build();
} else {
  console.log('用法: node build.js [config|build]');
}
