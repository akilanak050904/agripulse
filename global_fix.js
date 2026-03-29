const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const files = [
    'index.html',
    'profile.html',
    'b2b.html',
    'rental.html',
    'store.html',
    'livestock.html',
    'soil.html',
    'waste.html'
];

function generateSidebar(activeFile) {
    const items = [
        { name: 'Master Dashboard', icon: 'dashboard', link: 'index.html' },
        { name: 'Personal & Land', icon: 'landscape', link: 'profile.html' },
        { name: 'B2B Cooperative', icon: 'groups', link: 'b2b.html' },
        { name: 'Machinery Rental', icon: 'agriculture', link: 'rental.html' },
        { name: 'Verified Store', icon: 'verified_user', link: 'store.html' },
        { name: 'Livestock Hub', icon: 'pets', link: 'livestock.html' },
        { name: 'Soil Intelligence', icon: 'psychology', link: 'soil.html' },
        { name: 'Waste-to-Wealth', icon: 'recycling', link: 'waste.html' }
    ];

    return items.map(item => {
        const isActive = item.link === activeFile;
        const baseClass = isActive 
            ? 'bg-gradient-to-r from-[#0d631b] to-[#2e7d32] text-white shadow-lg translate-x-1' 
            : 'text-[#40493d] dark:text-emerald-100/80 hover:bg-[#dee5d6] dark:hover:bg-emerald-800/40';
        
        return `
        <a class="flex items-center gap-4 ${baseClass} mx-2 p-4 rounded-xl transition-all duration-200" href="${item.link}">
            <span class="material-symbols-outlined">${item.icon}</span>
            <span class="font-manrope font-semibold text-base">${item.name}</span>
        </a>`;
    }).join('\n');
}

files.forEach(file => {
    const filePath = path.join(publicDir, file);
    if (!fs.existsSync(filePath)) return;
    
    let content = fs.readFileSync(filePath, 'utf8');

    // 1. Component Injection of Sidebar
    // Match the <nav> block between <aside> tags
    const sidebarRegex = /<nav class="flex-1 space-y-1[^"]*">[\s\S]*?<\/nav>/;
    // or sometimes it's <nav class="flex-1 flex flex-col gap-1">
    const sidebarRegex2 = /<nav class="flex-1 flex flex-col gap-1[^"]*">[\s\S]*?<\/nav>/;
    
    const newSidebar = `<nav class="flex-1 space-y-1">\n${generateSidebar(file)}\n</nav>`;
    
    if (sidebarRegex.test(content)) {
        content = content.replace(sidebarRegex, newSidebar);
    } else if (sidebarRegex2.test(content)) {
        content = content.replace(sidebarRegex2, newSidebar);
    }

    // 2. Fix Index Hub Cards (Only for index.html)
    if (file === 'index.html') {
        const hubFixes = [
            { text: 'Land Profile', link: 'profile.html' },
            { text: 'B2B Market', link: 'b2b.html' },
            { text: 'Rentals', link: 'rental.html' },
            { text: 'Input Store', link: 'store.html' },
            { text: 'Soil Intelligence', link: 'soil.html' },
            { text: 'Livestock Hub', link: 'livestock.html' },
            { text: 'Waste-to-Wealth', link: 'waste.html' },
            { text: 'Cooperative', link: 'b2b.html' }
        ];

        hubFixes.forEach(hub => {
            const escapedText = hub.text.replace('&', '&amp;');
            // Look for the div that wraps this text and convert to <a>
            const hubRegex = new RegExp('<div([^>]+cursor-pointer[^>]*)>([\\s\\S]*?<h4[^>]*>' + escapedText + '<\\/h4>[\\s\\S]*?)<\\/div>', 'g');
            content = content.replace(hubRegex, (match, p1, p2) => {
                return `<a${p1}href="${hub.link}" class="block">${p2}</a>`;
            });
        });
    }

    // 3. Script Injection
    if (!content.includes('src="/js/app.js"')) {
        content = content.replace('</body>', '<script src="/js/app.js"></script>\n</body>');
    }

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Component-level fix applied to: ${file}`);
});
