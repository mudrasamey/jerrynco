const fs = require('fs');
const path = require('path');
const https = require('https');

const targetDir = path.join(__dirname, 'images', 'gallery');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Load existing Pearl photos
const existingData = JSON.parse(fs.readFileSync(path.join(__dirname, 'gallery-images.json'), 'utf8'));
// Ensure stay metadata on Pearl photos
const pearlList = existingData.map(item => ({
  ...item,
  stay: 'pearl',
  stayName: 'The Pearl (House No. 5)',
  stayLocation: 'Kharadi, Pune · Near EON, WTC',
  airbnbUrl: 'https://www.airbnb.co.in/rooms/1402083066158037539'
}));

// Load raw Arena photos
const arenaRaw = JSON.parse(fs.readFileSync(path.join(__dirname, 'listing2-photos.json'), 'utf8'));

// Curate Arena photos
const arenaCurated = arenaRaw.map((p, idx) => {
  let category = 'lounge';
  let categoryLabel = 'Living & Lounge';
  let title = 'The Arena Living Space';
  let subtitle = 'The Arena · House No. 4 · Football-themed 2BHK near EON, WTC';

  if (p.stopName === 'Living room') {
    category = 'lounge';
    categoryLabel = 'Living & Lounge';
    title = idx === 0 ? 'Football Fan Lounge & 65" TV' : (p.caption || `High-Floor Living Room View ${idx + 1}`);
    subtitle = 'The Arena · Curated sports memorabilia & comfortable sectional seating';
  } else if (p.stopName === 'Full kitchen') {
    category = 'kitchen';
    categoryLabel = 'Kitchen & Dining';
    title = p.caption || `Modular Kitchen & Appliances ${idx + 1}`;
    subtitle = 'The Arena · Gas hob, refrigerator, microwave & breakfast dining';
  } else if (p.stopName === 'Bedroom 1') {
    category = 'bedroom';
    categoryLabel = 'Bedroom & Suite';
    title = p.caption || `Master Bedroom Suite ${idx + 1}`;
    subtitle = 'The Arena · King bed with skyline balcony view & attached bath';
  } else if (p.stopName === 'Bedroom 2') {
    category = 'bedroom';
    categoryLabel = 'Bedroom & Suite';
    title = p.caption || `Second Guest Bedroom ${idx + 1}`;
    subtitle = 'The Arena · Comfortable queen bed & dedicated work desk';
  } else if (p.stopName.includes('bathroom')) {
    category = 'bathroom';
    categoryLabel = 'Washroom & Bath';
    title = p.caption || `${p.stopName} & Sanitary Fittings`;
    subtitle = 'The Arena · Premium showers with 24/7 hot water supply';
  } else if (p.stopName.includes('Balcony')) {
    category = 'balcony';
    categoryLabel = 'Balcony & Views';
    title = p.caption || `${p.stopName} Skyline View`;
    subtitle = 'The Arena · High floor panoramic sunset vista overlooking Kharadi IT hub';
  } else if (p.stopName === 'Laundry area') {
    category = 'kitchen';
    categoryLabel = 'Kitchen & Utility';
    title = 'In-Unit Automatic Washer';
    subtitle = 'The Arena · Fully automatic washing machine & utility balcony';
  } else if (p.stopName === 'Events room') {
    category = 'lounge';
    categoryLabel = 'Community & Amenities';
    title = 'Building Clubhouse & Recreation';
    subtitle = 'The Arena · Society amenities & open landscaped areas';
  }

  const pad = String(idx + 1).padStart(2, '0');
  const filename = `the-arena-${pad}.jpg`;
  const localRelPath = `images/gallery/${filename}`;

  return {
    id: pearlList.length + idx + 1,
    stay: 'arena',
    stayName: 'The Arena (House No. 4)',
    stayLocation: 'Kharadi, Pune · Near EON, WTC',
    airbnbUrl: 'https://www.airbnb.co.in/rooms/1594261766918845899',
    category,
    categoryLabel,
    title,
    subtitle,
    room: p.stopName,
    src: localRelPath,
    thumb: localRelPath,
    remoteSrc: p.uri,
    width: p.width,
    height: p.height,
    orientation: p.orientation
  };
});

function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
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
        return reject(new Error(`Status ${res.statusCode} for ${fetchUrl}`));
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
  console.log(`Starting download of ${arenaCurated.length} photos for The Arena...`);
  let downloaded = 0;

  for (let i = 0; i < arenaCurated.length; i++) {
    const item = arenaCurated[i];
    const filename = path.basename(item.src);
    const dest = path.join(targetDir, filename);

    try {
      if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) {
        await downloadImage(item.remoteSrc, dest);
      }
      downloaded++;
      console.log(`[${downloaded}/${arenaCurated.length}] Downloaded ${filename} (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
    } catch (err) {
      console.error(`Error downloading item ${item.id}:`, err.message);
    }
  }

  // Combine Pearl + Arena
  const combined = [...pearlList, ...arenaCurated];
  console.log(`\nCombining datasets: ${pearlList.length} Pearl photos + ${arenaCurated.length} Arena photos = ${combined.length} total photos!`);

  fs.writeFileSync(path.join(__dirname, 'gallery-images.json'), JSON.stringify(combined, null, 2));

  const jsContent = `/**
 * Jerry & Co. Pune Stays - Comprehensive Gallery Dataset (All Local Photos)
 * Listing 1: House No. 5 | The Pearl Near EON, WTC (Airbnb 1402083066158037539)
 * Listing 2: House No. 4 | The Arena Near EON, WTC (Airbnb 1594261766918845899)
 * All photos saved locally under images/gallery/
 */
window.JerryGalleryData = ${JSON.stringify(combined, null, 2)};
`;
  fs.writeFileSync(path.join(__dirname, 'gallery-data.js'), jsContent);

  console.log('Saved combined gallery-images.json and gallery-data.js successfully!');
}

run().catch(console.error);
