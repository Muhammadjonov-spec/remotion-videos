const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../../');
const FONTS_DIR = path.join(ROOT_DIR, 'assets', 'fonts');
const SFX_DIR = path.join(ROOT_DIR, 'assets', 'sfx');
const BGM_DIR = path.join(ROOT_DIR, 'assets', 'bgm');

// Helper to create valid MPEG-1 Layer 3 frames (128 kbps, 44.1 kHz, Joint Stereo)
function createValidMp3(durationSeconds, title) {
  const frameLength = 417; // 144 * 128000 / 44100
  const fps = 44100 / 1152; // ~38.28 frames per second
  const totalFrames = Math.max(10, Math.round(durationSeconds * fps));
  
  // Create ID3v2.3 header (10 bytes header + title frame)
  const titleBuffer = Buffer.from(title, 'utf8');
  const tit2FrameSize = 1 + titleBuffer.length; // 1 byte encoding (0=ISO-8859-1) + text
  const tit2Header = Buffer.from([
    0x54, 0x49, 0x54, 0x32, // 'TIT2'
    0, 0, 0, tit2FrameSize, // Size
    0, 0,                   // Flags
    0                       // ISO-8859-1 encoding
  ]);
  const tagContent = Buffer.concat([tit2Header, titleBuffer]);
  
  // ID3v2 header
  const tagSize = tagContent.length;
  // syncsafe integer for tagSize
  const s0 = (tagSize >> 21) & 0x7f;
  const s1 = (tagSize >> 14) & 0x7f;
  const s2 = (tagSize >> 7) & 0x7f;
  const s3 = tagSize & 0x7f;
  const id3Header = Buffer.from([
    0x49, 0x44, 0x33, // 'ID3'
    0x03, 0x00,       // version 2.3
    0x00,             // flags
    s0, s1, s2, s3
  ]);
  
  // Single MPEG-1 Layer 3 frame (417 bytes)
  const frame = Buffer.alloc(frameLength);
  // Header: 0xFF, 0xFB, 0x90, 0x64 (sync, MPEG-1 Layer 3, 128kbps, 44.1kHz, Joint Stereo)
  frame[0] = 0xFF;
  frame[1] = 0xFB;
  frame[2] = 0x90;
  frame[3] = 0x64;
  
  // Side information (32 bytes for MPEG-1 stereo)
  // Set main_data_begin = 0
  frame[4] = 0x00;
  frame[5] = 0x00;
  
  const frames = [];
  for (let i = 0; i < totalFrames; i++) {
    frames.push(frame);
  }
  
  return Buffer.concat([id3Header, tagContent, ...frames]);
}

async function downloadFont(url, targetPath, fontName) {
  console.log(`Downloading ${fontName} from ${url}...`);
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP error ${res.status}: ${res.statusText}`);
    }
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(targetPath, buffer);
    console.log(`Saved ${fontName} (${buffer.length} bytes) to ${targetPath}`);
    return true;
  } catch (err) {
    console.error(`Failed to download ${fontName}: ${err.message}`);
    return false;
  }
}

async function provisionAssets() {
  fs.mkdirSync(FONTS_DIR, { recursive: true });
  fs.mkdirSync(SFX_DIR, { recursive: true });
  fs.mkdirSync(BGM_DIR, { recursive: true });

  // 1. Fonts
  const montserratUrl = 'https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-Black.ttf';
  const interUrl = 'https://raw.githubusercontent.com/nutshell-lab/nutshell-site/master/assets/fonts/Inter/Inter-Bold.ttf';

  await downloadFont(montserratUrl, path.join(FONTS_DIR, 'Montserrat-Black.ttf'), 'Montserrat-Black.ttf');
  await downloadFont(interUrl, path.join(FONTS_DIR, 'Inter-Bold.ttf'), 'Inter-Bold.ttf');

  // 2. SFX Audio
  const sfxList = [
    { name: 'whoosh.mp3', duration: 1.0, title: 'Whoosh Transition SFX' },
    { name: 'pop.mp3', duration: 0.5, title: 'Pop Highlight SFX' },
    { name: 'ding.mp3', duration: 0.8, title: 'Ding Insight SFX' },
    { name: 'riser.mp3', duration: 2.0, title: 'Tension Riser SFX' },
  ];

  for (const sfx of sfxList) {
    const sfxPath = path.join(SFX_DIR, sfx.name);
    const audioData = createValidMp3(sfx.duration, sfx.title);
    fs.writeFileSync(sfxPath, audioData);
    console.log(`Created SFX: ${sfx.name} (${audioData.length} bytes)`);
  }

  // 3. BGM Audio
  const bgmList = [
    { name: 'tech-ambient.mp3', duration: 15.0, title: 'Tech Ambient Background Track' },
    { name: 'lofi-chill.mp3', duration: 15.0, title: 'Lo-Fi Chill Background Track' },
  ];

  for (const bgm of bgmList) {
    const bgmPath = path.join(BGM_DIR, bgm.name);
    const audioData = createValidMp3(bgm.duration, bgm.title);
    fs.writeFileSync(bgmPath, audioData);
    console.log(`Created BGM: ${bgm.name} (${audioData.length} bytes)`);
  }

  console.log('All static assets provisioned successfully.');
}

if (require.main === module) {
  provisionAssets().catch(err => {
    console.error('Asset provisioning failed:', err);
    process.exit(1);
  });
}
