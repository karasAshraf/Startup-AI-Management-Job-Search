const fs = require('fs');
const files = [
    'e:/project4/frontend/script.js',
    'e:/project4/frontend/services.html',
    'e:/project4/frontend/create-job.html',
    'e:/project4/frontend/create-company.html',
    'e:/project4/frontend/dashboard.html',
    'e:/project4/frontend/projects.html',
    'e:/project4/frontend/index.html'
];
files.forEach(file => {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');

    // Replace all localStorage accesses with safeStorage
    content = content.replace(/localStorage\./g, 'safeStorage.');

    if (file.endsWith('script.js')) {
        const safeStorageCode = `
// Safe Storage Wrapper
window.sessionFallback = {};
window.safeStorage = {
    getItem: function(key) {
        try { return localStorage.getItem(key); }
        catch(e) { return window.sessionFallback[key] || null; }
    },
    setItem: function(key, value) {
        try { localStorage.setItem(key, value); }
        catch(e) { window.sessionFallback[key] = value; }
    },
    removeItem: function(key) {
        try { localStorage.removeItem(key); }
        catch(e) { delete window.sessionFallback[key]; }
    },
    clear: function() {
        try { localStorage.clear(); }
        catch(e) { window.sessionFallback = {}; }
    }
};
`;
        content = content.replace("const API_URL = 'http://localhost:5000';", "const API_URL = 'http://localhost:5000';\n" + safeStorageCode);
        
        const oldNavFunc = `function updateNavigation() {
    const navLinks = {
        'nav-home': t('nav.home'),
        'nav-services': t('nav.services'),
        'nav-pricing': t('nav.pricing'),
        'nav-create-company': t('nav.build_company'),
        'nav-jobs': t('nav.find_jobs'),
        'nav-dashboard': t('nav.dashboard'),
        'nav-projects': t('nav.projects')
    };
    
    Object.entries(navLinks).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = text;
    });
}`;
        const newNavFunc = `function updateNavigation() {
    const navLinks = {
        'nav-home': t('nav.home'),
        'nav-services': t('nav.services'),
        'nav-pricing': t('nav.pricing'),
        'nav-create-company': t('nav.build_company'),
        'nav-jobs': t('nav.find_jobs'),
        'nav-dashboard': t('nav.dashboard'),
        'nav-projects': t('nav.projects')
    };
    
    Object.entries(navLinks).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) {
            const aTag = element.querySelector('a');
            if (aTag) {
                aTag.textContent = text;
            } else {
                element.textContent = text;
            }
        }
    });
}`;
        content = content.replace(oldNavFunc, newNavFunc);
    }
    fs.writeFileSync(file, content);
});
console.log('Update Complete');
