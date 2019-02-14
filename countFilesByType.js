const fs = require('fs');
const path = require('path');

// Get target directory from argument or use current folder
const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();

// Object to store counts by extension
const counts = {};

// Common file type categories
const TYPE_MAP = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'ico', 'tiff'],
    video: ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v'],
    audio: ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a'],
    document: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'odt'],
    archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'],
    code: ['html', 'htm', 'php', 'js', 'jsx', 'ts', 'tsx', 'css', 'scss', 'json', 'xml', 'yml', 'yaml', 'md'],
    script: ['sh', 'bash', 'py', 'rb', 'pl', 'go', 'java', 'c', 'cpp', 'cs', 'swift']
};

function getExtension(filename) {
    const ext = path.extname(filename).toLowerCase();
    return ext.startsWith('.') ? ext.slice(1) : ext;
}

function getCategory(ext) {
    for (const [category, extensions] of Object.entries(TYPE_MAP)) {
        if (extensions.includes(ext)) {
            return category;
        }
    }
    return ext; // fallback to extension itself
}

function countFilesInDir(dir) {
    try {
        const items = fs.readdirSync(dir);
        items.forEach(item => {
            const fullPath = path.join(dir, item);
            try {
                const stats = fs.statSync(fullPath);
                if (stats.isFile()) {
                    const ext = getExtension(item);
                    if (ext) {
                        const category = getCategory(ext);
                        counts[category] = (counts[category] || 0) + 1;
                    }
                } else if (stats.isDirectory()) {
                    // Optional: Skip common large folders
                    const base = path.basename(fullPath);
                    if (!['node_modules', '.git', '.vscode'].includes(base)) {
                        countFilesInDir(fullPath);
                    }
                }
            } catch (err) {
                // Skip inaccessible files/folders silently
            }
        });
    } catch (err) {
        console.error(`Error reading ${dir}:`, err.message);
    }
}

// Start counting
countFilesInDir(targetDir);

// Sort and display results
const entries = Object.entries(counts);
if (entries.length === 0) {
    console.log('No files found.');
} else {
    // Sort by count (descending), then alphabetically
    entries.sort((a, b) => {
        if (b[1] === a[1]) return a[0].localeCompare(b[0]);
        return b[1] - a[1];
    });

    console.log(`\nFiles in "${path.relative(process.cwd(), targetDir) || '.'}":\n`);
    entries.forEach(([type, count]) => {
        const label = count === 1 ? 'file' : 'files';
        console.log(`${type.charAt(0).toUpperCase() + type.slice(1)}: ${count} ${label}`);
    });
    console.log(`\nTotal: ${entries.reduce((sum, [_, c]) => sum + c, 0)} files`);
}