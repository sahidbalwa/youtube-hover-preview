/**
 * YouTube-style hover preview
 * - No video seek during hover
 * - Uses pre-extracted images
 */

// Visible video (playback)
const mainVideo = document.getElementById("mainVideo");

// Hidden video (frame extraction)
const hiddenVideo = document.createElement("video");
hiddenVideo.src = "sample.mp4";
hiddenVideo.muted = true;

// UI elements
const timeline = document.getElementById("timeline");
const previewBox = document.getElementById("previewBox");
const previewImg = document.getElementById("previewImg");
const timestamp = document.getElementById("timestamp");

// Canvas for extraction
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

// Frame storage
const frames = [];
const INTERVAL = 2; // seconds

/**
 * Extract frames ONCE when metadata loads
 */
hiddenVideo.addEventListener("loadedmetadata", async () => {
  canvas.width = hiddenVideo.videoWidth;
  canvas.height = hiddenVideo.videoHeight;

  for (let t = 0; t < hiddenVideo.duration; t += INTERVAL) {
    await extractFrame(t);
  }
});

/**
 * Extract frame using hidden video
 */
function extractFrame(time) {
  return new Promise((resolve) => {
    hiddenVideo.currentTime = time;
    hiddenVideo.onseeked = () => {
      ctx.drawImage(hiddenVideo, 0, 0);
      frames.push(canvas.toDataURL("image/jpeg"));
      resolve();
    };
  });
}

/**
 * Hover logic (PURE IMAGE SWAP)
 */
timeline.addEventListener("mousemove", (e) => {
  if (!frames.length) return;

  const percent = e.offsetX / timeline.offsetWidth;
  const videoTime = percent * hiddenVideo.duration;
  const index = Math.floor(videoTime / INTERVAL);

  if (!frames[index]) return;

  previewImg.src = frames[index];
  timestamp.textContent = formatTime(videoTime);
  previewBox.style.left = `${e.offsetX - 80}px`;
  previewBox.style.display = "block";
});

/**
 * Hide preview
 */
timeline.addEventListener("mouseleave", () => {
  previewBox.style.display = "none";
});

/**
 * Format seconds → mm:ss
 */
function formatTime(time) {
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
