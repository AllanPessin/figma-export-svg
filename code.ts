figma.showUI(__html__, { width: 320, height: 480 });

async function getPreviewData(node: SceneNode & ExportMixin, scale = 0.5): Promise<string | null> {
  try {
    const bytes = await node.exportAsync({
      format: 'PNG',
      constraint: { type: 'SCALE', value: scale }
    });
    return figma.base64Encode(bytes);
  } catch {
    return null;
  }
}

async function sendSelectionPreviews() {
  const selection = figma.currentPage.selection;
  const exportable = selection.filter((n): n is SceneNode & ExportMixin => 'exportAsync' in n);

  const items: { name: string; pngData: string | null }[] = [];

  for (const node of exportable) {
    const pngData = await getPreviewData(node, 0.5);
    items.push({ name: node.name, pngData });
  }

  figma.ui.postMessage({ type: 'selection-preview', items });
}

figma.on('selectionchange', () => {
  sendSelectionPreviews();
});

sendSelectionPreviews();

figma.ui.onmessage = async (msg: any) => {
  if (msg.type !== 'export-webp') return;

  const selection = figma.currentPage.selection;
  const exportable = selection.filter((n): n is SceneNode & ExportMixin => 'exportAsync' in n);

  if (!exportable.length) {
    figma.notify('Selecione pelo menos um elemento');
    figma.ui.postMessage({ type: 'export-complete', total: 0, success: 0, failed: 0 });
    return;
  }

  figma.notify(`Exportando ${exportable.length} elemento(s)...`);

  let exportedCount = 0;
  let failedCount   = 0;

  for (const node of exportable) {
    try {
      const pngBytes = await node.exportAsync({
        format: 'PNG',
        constraint: { type: 'SCALE', value: msg.scale || 1 }
      });

      figma.ui.postMessage({
        type: 'process-image',
        name: node.name,
        pngData: figma.base64Encode(pngBytes),
        quality: msg.quality || 96,
        scale: msg.scale || 1
      });

      exportedCount++;
    } catch (error: any) {
      console.error(`Erro ao exportar "${node.name}":`, error);
      failedCount++;
      figma.ui.postMessage({
        type: 'export-error',
        name: node.name,
        message: error?.message || 'Erro desconhecido'
      });
    }
  }

  if (exportedCount > 0 && failedCount === 0) {
    figma.notify(`${exportedCount} elemento(s) exportado(s) ✓`);
  } else if (exportedCount > 0) {
    figma.notify(`${exportedCount} exportado(s), ${failedCount} falha(s)`);
  } else {
    figma.notify('Falha na exportação', { error: true });
  }

  figma.ui.postMessage({
    type: 'export-complete',
    total: exportable.length,
    success: exportedCount,
    failed: failedCount
  });
};