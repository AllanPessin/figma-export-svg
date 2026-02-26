import { convertToWebP } from './utils.js';
import { setCardState, triggerDownload, setStatus } from './ui.js';

export async function processOne(id, imageMap, quality, previewsEl) {
  const entry = imageMap[id];
  if (!entry) return false;
  setCardState(previewsEl, id, 'working');
  try {
    const blob = await convertToWebP(entry.pngData, quality);
    const name = entry.customName.replace(/\.webp$/i, '');
    triggerDownload(blob, name + '.webp');
    setCardState(previewsEl, id, 'done');
    return true;
  } catch (err) {
    console.error('Erro ao processar', entry.originalName, err);
    setCardState(previewsEl, id, 'fail');
    return false;
  }
}