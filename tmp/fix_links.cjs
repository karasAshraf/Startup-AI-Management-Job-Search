const fs = require('fs');
const path = require('path');
const dir = 'e:/project4/frontend/';

const files = fs.readdirSync(dir);
files.forEach(file => {
    const fullPath = path.join(dir, file);
    if (!fs.statSync(fullPath).isFile()) return;

    if (file.endsWith('.html')) {
        let content = fs.readFileSync(fullPath, 'utf8');

        // Fix href='...' or href="..." relative links
        content = content.replace(/href=\"([a-zA-Z0-9_-]+\.html(#.*)?)\"/g, 'href=\"./$1\"');
        content = content.replace(/href=\'([a-zA-Z0-9_-]+\.html(#.*)?)\'/g, "href='./$1'");

        // Fix window.location.href assignments
        content = content.replace(/window\.location\.href\s*=\s*'([a-zA-Z0-9_-]+\.html(#.*)?)'/g, "window.location.href='./$1'");
        content = content.replace(/window\.location\.href\s*=\s*\"([a-zA-Z0-9_-]+\.html(#.*)?)\"/g, 'window.location.href=\"./$1\"');

        // Remove the event delegation listener if found (the one we added to pricing.html)
        const delegationRegex = /\/\/ 3 & 4 & 5\. Event Delegation, Path Handling, and Debug Check[\s\S]*?\}\);/g;
        content = content.replace(delegationRegex, '// Event delegation removed per user request.');

        fs.writeFileSync(fullPath, content);
    } else if (file === 'script.js') {
        let content = fs.readFileSync(fullPath, 'utf8');

        // Fix window.location.href assignments
        content = content.replace(/window\.location\.href\s*=\s*'([a-zA-Z0-9_-]+\.html(#.*)?)'/g, "window.location.href='./$1'");
        content = content.replace(/window\.location\.href\s*=\s*\"([a-zA-Z0-9_-]+\.html(#.*)?)\"/g, 'window.location.href=\"./$1\"');
        
        fs.writeFileSync(fullPath, content);
    }
});
console.log('Update Complete');
