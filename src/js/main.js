import { updateSlider } from './ui.js';
import { processOne } from './export.js';

document.addEventListener('DOMContentLoaded', () => {
  const exportBtn = document.getElementById('export');
  const statusBar = document.getElementById('statusBar');
  const qualitySlider = document.getElementById('quality');
  const qualityBadge = document.getElementById('qualityBadge');
  const previewsEl = document.getElementById('previews');
  const countLabel = document.getElementById('countLabel');

  qualitySlider.addEventListener('input', () => updateSlider(qualitySlider, qualityBadge));
  updateSlider(qualitySlider, qualityBadge);

  exportBtn.addEventListener('click', async () => {
    const ids = [...pendingIds];
    if (ids.length === 0) {
      setStatus(statusBar, 'Nenhum elemento selecionado.', 'error');
      return;
    }

    const quality = Number(qualitySlider.value);
    const scale = Number(document.getElementById('scale').value);

    totalFiles = 0;
    processedFiles = 0;
    isExporting = true;
    exportBtn.disabled = true;
    exportBtn.textContent = 'Exportando…';
    setStatus(statusBar, 'Gerando arquivos…', 'progress');

    for (const id of ids) {
      await processOne(id, imageMap, quality, previewsEl);
    }

    setStatus(statusBar, 'Exportação concluída!', 'success');
  });
});
console.log('UI carregada');