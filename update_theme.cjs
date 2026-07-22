const fs = require('fs');
let css = fs.readFileSync('src/index.css', 'utf8');

const themeCss = `
  [data-theme="midnight"] { --theme-primary: #1e3a8a; --theme-secondary: #3b82f6; --theme-primary-rgb: 30, 58, 138; --theme-secondary-rgb: 59, 130, 246; }
  [data-theme="forest"] { --theme-primary: #064e3b; --theme-secondary: #10b981; --theme-primary-rgb: 6, 78, 59; --theme-secondary-rgb: 16, 185, 129; }
  [data-theme="crimson"] { --theme-primary: #7f1d1d; --theme-secondary: #ef4444; --theme-primary-rgb: 127, 29, 29; --theme-secondary-rgb: 239, 68, 68; }
  [data-theme="sunset"] { --theme-primary: #9a3412; --theme-secondary: #f97316; --theme-primary-rgb: 154, 52, 18; --theme-secondary-rgb: 249, 115, 22; }
  [data-theme="amethyst"] { --theme-primary: #4c1d95; --theme-secondary: #8b5cf6; --theme-primary-rgb: 76, 29, 149; --theme-secondary-rgb: 139, 92, 246; }
  [data-theme="ocean"] { --theme-primary: #083344; --theme-secondary: #06b6d4; --theme-primary-rgb: 8, 51, 68; --theme-secondary-rgb: 6, 182, 212; }
  [data-theme="solar"] { --theme-primary: #713f12; --theme-secondary: #eab308; --theme-primary-rgb: 113, 63, 18; --theme-secondary-rgb: 234, 179, 8; }
  [data-theme="rose"] { --theme-primary: #881337; --theme-secondary: #f43f5e; --theme-primary-rgb: 136, 19, 55; --theme-secondary-rgb: 244, 63, 94; }
  [data-theme="monochrome"] { --theme-primary: #404040; --theme-secondary: #a3a3a3; --theme-primary-rgb: 64, 64, 64; --theme-secondary-rgb: 163, 163, 163; }
`;

// Inject into :root
css = css.replace('--color-muted: #64748b;', '--color-muted: #64748b;\n    --theme-primary: #0ea5e9;\n    --theme-secondary: #d946ef;\n    --theme-primary-rgb: 14, 165, 233;\n    --theme-secondary-rgb: 217, 70, 239;');

// Inject theme classes after .light
css = css.replace('  .light {', themeCss + '\n\n  .light {');

// Replace colors
css = css.replace(/#0ea5e9/g, 'var(--theme-primary)');
css = css.replace(/#d946ef/g, 'var(--theme-secondary)');
css = css.replace(/rgba\(14,\s*165,\s*233,/g, 'rgba(var(--theme-primary-rgb),');
css = css.replace(/rgba\(217,\s*70,\s*239,/g, 'rgba(var(--theme-secondary-rgb),');

fs.writeFileSync('src/index.css', css);
console.log('Successfully updated index.css');
