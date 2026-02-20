// if (figma.editorType === 'figma') {
figma.showUI(__html__, { width: 400, height: 280 });

figma.ui.onmessage = async (msg: any) => {
  if (msg.type !== 'export-webp') return;

  const selection = figma.currentPage.selection;

  if (!selection.length) {
    figma.notify('Selecione pelo menos um elemento');
    return;
  }

  // Mensagem inicial
  figma.notify(`Exportando ${selection.length} elemento(s) como WebP...`);

  let exportedCount = 0;
  let failedCount = 0;

  for (const node of selection) {
    if (!('exportAsync' in node)) {
      // figma.notify(`${node.name} não pode ser exportado`);
      continue;
    }

    try {
      // Exportar como PNG
      const pngBytes = await node.exportAsync({
        format: 'PNG',
        constraint: { 
          type: 'SCALE', 
          value: msg.scale || 1 
        }
      });
      
      // Enviar para UI
      figma.ui.postMessage({
        type: 'process-image',
        name: node.name,
        pngData: figma.base64Encode(pngBytes),
        quality: msg.quality || 96,
        scale: msg.scale || 1
      });
      
      exportedCount++;
      
    } catch (error: any) {
      console.error('Erro ao exportar:', error);
      failedCount++;
      figma.ui.postMessage({
        type: 'export-error',
        name: node.name,
        message: error.message
      });
    }
  }

  // Mensagem final
  let finalMessage = '';
  if (exportedCount > 0 && failedCount === 0) {
    finalMessage = `${exportedCount} arquivo(s) WebP exportado(s) com sucesso`;
  } else if (exportedCount > 0 && failedCount > 0) {
    finalMessage = `${exportedCount} exportado(s), ${failedCount} falha(s)`;
  } else {
    finalMessage = 'Falha na exportação';
  }
  
  figma.notify(finalMessage);
  
  // Enviar mensagem final para UI
  figma.ui.postMessage({
    type: 'export-complete',
    total: selection.length,
    success: exportedCount,
    failed: failedCount
  });
};
// }