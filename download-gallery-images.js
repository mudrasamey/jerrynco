const fs = require('fs');
const path = require('path');
const https = require('https');

const targetDir = path.join(__dirname, 'images', 'gallery');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'curated-gallery.json'), 'utf8'));

console.log(`Starting download of ${list.length} images to ${targetDir}...`);

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    // We request optimized 1200px width for fast loading while maintaining crisp retina quality
    const fetchUrl = url.includes('?') ? url : `${url}?im_w=1200`;
    
    https.get(fetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadImage(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Failed with status ${res.statusCode} for ${fetchUrl}`));
      }
      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve();
      });
      fileStream.on('error', err => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

async function run() {
  const updatedList = [];
  let completed = 0;

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const pad = String(i + 1).padStart(2, '0');
    const filename = `the-pearl-${pad}.jpg`;
    const localRelPath = `images/gallery/${filename}`;
    const localAbsPath = path.join(targetDir, filename);

    try {
      if (!fs.existsSync(localAbsPath) || fs.statSync(localAbsPath).size === 0) {
        await downloadImage(item.src, localAbsPath);
      }
      completed++;
      console.log(`[${completed}/${list.length}] Downloaded ${filename} (${(fs.statSync(localAbsPath).size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.error(`Error downloading item ${item.id}:`, err.message);
    }

    updatedList.push({
      ...item,
      src: localRelPath,
      thumb: localRelPath,
      remoteSrc: item.src
    });
  }

  // Save updated local JSON and JS
  fs.writeFileSync(path.join(__dirname, 'gallery-images.json'), JSON.stringify(updatedList, null, 2));
  
  const jsContent = `/**
 * Jerry & Co. Pune Stays - Gallery Dataset (Local Photos)
 * Listing: House No. 5 | The Pearl Near EON, WTC (Airbnb 1402083066158037539)
 * All photos saved locally under images/gallery/
 */
window.JerryGalleryData = ${JSON.stringify(updatedList, null, 2)};
`;
  fs.writeFileSync(path.join(__dirname, 'gallery-data.js'), jsContent);

  console.log(`\nAll done! Saved ${completed} local images, updated gallery-images.json and gallery-data.js.`);
}

run().catch(console.error);
