const fs = require('fs');
const path = require('path');
const https = require('https');

const targetDir = path.join(__dirname, 'images', 'stays');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const staysToDownload = [
  {
    filename: 'stay-the-pearl.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1402083066158037539/original/4b87d0af-69f2-4bb0-9d46-37bd05e9ca0a.jpeg?im_w=1200'
  },
  {
    filename: 'stay-the-arena.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1594261766918845899/original/af729ce8-5245-4cac-b9b4-86f8429ee687.jpeg?im_w=1200'
  },
  {
    filename: 'stay-house-01.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1594261792385348332/original/19db6651-23be-4f9b-85b9-cb21e2dd1adc.jpeg?im_w=1200'
  },
  {
    filename: 'stay-house-03.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1730694232023824848/original/ee4ebcd8-bfe2-4147-90d1-950bf2b83dcc.jpeg?im_w=1200'
  },
  {
    filename: 'stay-the-ninth.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1730694327356238447/original/9427a5dc-72b7-41a2-b1c7-547c7f54f5d3.jpeg?im_w=1200'
  },
  {
    filename: 'stay-the-nazara.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1770293897136089662/original/e8c1d4e0-3a1a-4bcd-9f68-0f7f13494c0f.jpeg?im_w=1200'
  },
  {
    filename: 'stay-alay.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1770293925685943443/original/f1481ccd-f88a-4973-ad97-9f5379913fb6.jpeg?im_w=1200'
  },
  {
    filename: 'stay-the-avenue.jpg',
    url: 'https://a0.muscache.com/im/pictures/hosting/Hosting-1402083066158037539/original/8a628e7d-b62e-4a56-88d2-d8cc6c5cdc81.jpeg?im_w=1200'
  }
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Status ${res.statusCode} for ${url}`));
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => { stream.close(); resolve(); });
      stream.on('error', err => { fs.unlink(dest, () => {}); reject(err); });
    }).on('error', reject);
  });
}

async function run() {
  console.log(`Downloading ${staysToDownload.length} stay cover images to ${targetDir}...`);
  for (let i = 0; i < staysToDownload.length; i++) {
    const s = staysToDownload[i];
    const dest = path.join(targetDir, s.filename);
    try {
      if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) {
        await downloadFile(s.url, dest);
      }
      console.log(`[${i + 1}/${staysToDownload.length}] Saved ${s.filename} (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
    } catch(e) {
      console.error(`Error downloading ${s.filename}:`, e.message);
    }
  }
  console.log('All stay images successfully downloaded locally!');
}

run().catch(console.error);
