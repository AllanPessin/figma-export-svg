import '../css/styles.css'

export function updateSlider(qualitySlider, qualityBadge) {
  const v = Number(qualitySlider.value);
  const pct = ((v - 1) / 99) * 100;
  qualityBadge.textContent = v + '%';
  qualitySlider.style.background =
    `linear-gradient(to right, #18a0fb ${pct}%, #e0e0e0 ${pct}%)`;
}

export function buildThumb(pngBase64) {
  const wrap = document.createElement('div');
  wrap.className = 'preview-thumb';

  if (!pngBase64) {
    wrap.innerHTML = '<span class="placeholder">🖼</span>';
    return wrap;
  }

  wrap.innerHTML = '<span class="placeholder">⏳</span>';

  const img = new Image();
  img.addEventListener('load', () => {
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
    wrap.innerHTML = '';
    wrap.appendChild(img);
  });
  img.addEventListener('error', () => {
    wrap.innerHTML = '<span class="placeholder">🖼</span>';
  });
  img.src = 'data:image/png;base64,' + pngBase64;

  return wrap;
}

export function setStatus(statusBar, msg, type) {
  statusBar.textContent = msg;
  statusBar.className = type || 'info';
}

export function setCardState(previewsEl, id, state) {
  const card = previewsEl.querySelector(`.preview-card[data-sid="${id}"]`);
  const statusEl = previewsEl.querySelector(`.preview-status[data-sid="${id}"]`);
  if (!card || !statusEl) return;
  card.classList.remove('done', 'fail');
  if (state === 'done') { card.classList.add('done'); statusEl.textContent = '✅'; }
  if (state === 'fail') { card.classList.add('fail'); statusEl.textContent = '❌'; }
  if (state === 'working') { statusEl.textContent = '⏳'; }
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
}