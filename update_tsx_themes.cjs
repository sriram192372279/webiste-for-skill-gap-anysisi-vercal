const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Replace linear gradients
      content = content.replace(/linear-gradient\(135deg,\s*#0ea5e9,\s*#d946ef\)/g, 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))');
      content = content.replace(/linear-gradient\(135deg,#0ea5e9,#d946ef\)/g, 'linear-gradient(135deg, var(--theme-primary), var(--theme-secondary))');
      
      // Replace text gradient colors if any
      content = content.replace(/#0ea5e9/g, 'var(--theme-primary)');
      content = content.replace(/#d946ef/g, 'var(--theme-secondary)');
      
      // Replace rgba colors
      content = content.replace(/rgba\(14,\s*165,\s*233,/g, 'rgba(var(--theme-primary-rgb),');
      content = content.replace(/rgba\(217,\s*70,\s*239,/g, 'rgba(var(--theme-secondary-rgb),');
      
      fs.writeFileSync(fullPath, content);
    }
  }
}

processDir(path.join(__dirname, 'src'));
console.log('Successfully updated all TSX files');
