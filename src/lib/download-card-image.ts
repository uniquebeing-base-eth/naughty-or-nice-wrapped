import html2canvas from 'html2canvas';

const sanitizeFilename = (filename: string) =>
  filename.replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || 'wrapped-card';

export const downloadCardImage = async (elementId: string, filename: string): Promise<void> => {
  const cardElement = document.getElementById(elementId);
  if (!cardElement) throw new Error(`Card element not found: ${elementId}`);

  const canvas = await html2canvas(cardElement, {
    backgroundColor: '#171015',
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((image) => {
      if (image) resolve(image);
      else reject(new Error('Failed to create PNG image'));
    }, 'image/png');
  });

  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `${sanitizeFilename(filename)}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
};
