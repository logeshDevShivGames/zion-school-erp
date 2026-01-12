const fs = require('fs');
const path = require('path');


// Utility to copy paths recursively
const copyRecursive = (src, dest) => {
  if (!fs.existsSync(src)) return;
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const file of fs.readdirSync(src)) {
      copyRecursive(path.join(src, file), path.join(dest, file));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
};

const buildDir = 'deploy';
const standaloneDir = path.join(buildDir, 'standalone');

// Step 1: Clean and recreate deploy directory
if (fs.existsSync(buildDir)) fs.rmSync(buildDir, { recursive: true, force: true });
fs.mkdirSync(standaloneDir, { recursive: true });

// Step 2: Copy .next/standalone to deploy/standalone
console.log('— Copying standalone build');
copyRecursive('.next/standalone', standaloneDir);

// Step 3: Copy .next/static into deploy/standalone/.next/static
console.log('— Copying static assets into standalone/.next');
copyRecursive('.next/static', path.join(standaloneDir, '.next/static'));

// Step 4: Copy public into deploy/standalone/public
console.log('— Copying public assets');
copyRecursive('public', path.join(standaloneDir, 'public'));

// Step 5: Copy config files into deploy/standalone
console.log('— Copying config files');
['package.json', 'package-lock.json', '.env.production', 'server.js'].forEach(file => {
  if (fs.existsSync(file)) {
    copyRecursive(file, path.join(standaloneDir, file));
  }
});

console.log(`✅ Build ready in ./${standaloneDir} — all files copied.`);
