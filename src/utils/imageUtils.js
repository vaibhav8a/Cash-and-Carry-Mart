// Simple image utility to avoid external placeholder dependencies
export const getPlaceholderImage = (type = 'product', width = 300, height = 200) => {
    // Use a simple data URL for placeholder images
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Set background color
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, width, height);

    // Add text
    ctx.fillStyle = '#6c757d';
    ctx.font = '16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = type === 'category' ? 'Category' : 'Product';
    ctx.fillText(text, width / 2, height / 2);

    return canvas.toDataURL();
};

// Alternative: Use a simple base64 encoded 1x1 transparent pixel
export const getTransparentPixel = () => {
    return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
};

// Simple colored rectangle
export const getColoredPlaceholder = (width = 300, height = 200, bgColor = '#f8f9fa', textColor = '#6c757d', text = 'Image') => {
    return `data:image/svg+xml;base64,${btoa(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${bgColor}"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="14" fill="${textColor}" text-anchor="middle" dy=".3em">${text}</text>
    </svg>
  `)}`;
};