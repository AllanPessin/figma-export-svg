export function safeId(name, index) {
  return 'img_' + index + '_' + name.replace(/[^a-zA-Z0-9]/g, '_');
}

export function convertToWebP(pngBase64, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('toBlob retornou null')),
        'image/webp',
        quality / 100
      );
    });
    img.addEventListener('error', () => reject(new Error('Erro ao carregar imagem')));
    img.src = 'data:image/png;base64,' + pngBase64;
  });
}