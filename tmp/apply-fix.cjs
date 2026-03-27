const fs = require('fs');
const path = require('path');

const dir = 'E:/project4/frontend';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const scriptTag = '<script src="startup-fix.js"></script>';

let updated = 0;
for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes(scriptTag)) {
    // replace last occurrence of </body>
    const idx = content.lastIndexOf('</body>');
    if (idx !== -1) {
      // Find indentation before </body>
      let spaceStart = idx;
      while (spaceStart > 0 && (content[spaceStart - 1] === ' ' || content[spaceStart - 1] === '\t')) {
        spaceStart--;
      }
      const indent = content.substring(spaceStart, idx);
      
      content = content.substring(0, spaceStart) + indent + scriptTag + '\n' + indent + '</body>';
      // Wait, the original string was '</body>', so we append it again correctly.
      fs.writeFileSync(filePath, content, 'utf8');
      updated++;
      console.log(`Updated: ${file}`);
    } else {
      console.log(`No </body> tag found in: ${file}`);
    }
  } else {
    console.log(`Already has script: ${file}`);
  }
}
console.log(`Done. Updated ${updated} files.`);
