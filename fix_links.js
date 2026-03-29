const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));

const mapping = {
    'Master Dashboard': 'index.html',
    'Personal &amp; Land': 'profile.html',
    'B2B Cooperative': 'b2b.html',
    'Machinery Rental': 'rental.html',
    'Verified Store': 'store.html',
    'Livestock Hub': 'livestock.html',
    'Soil Intelligence': 'soil.html',
    'Waste-to-Wealth': 'waste.html'
};

files.forEach(file => {
    let content = fs.readFileSync(path.join(publicDir, file), 'utf8');
    
    let parts = content.split('<a ');
    for (let i = 1; i < parts.length; i++) {
        let aTagClose = parts[i].indexOf('</a>');
        if (aTagClose > -1) {
            let innerHtml = parts[i].substring(0, aTagClose);
            for (const [text, link] of Object.entries(mapping)) {
                if (innerHtml.includes(text)) {
                    if (link !== '#' && parts[i].includes('href="#"')) {
                        let endOfTagParams = parts[i].indexOf('>');
                        let tagParams = parts[i].substring(0, endOfTagParams);
                        tagParams = tagParams.replace('href="#"', `href="${link}"`);
                        parts[i] = tagParams + parts[i].substring(endOfTagParams);
                    }
                }
            }
        }
    }
    fs.writeFileSync(path.join(publicDir, file), parts.join('<a '), 'utf8');
    console.log(`Updated ${file}`);
});
