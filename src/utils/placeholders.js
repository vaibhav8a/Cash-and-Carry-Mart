// Utility function to generate local SVG placeholder images
// This avoids external API calls and network errors

export const generatePlaceholder = (text, width = 80, height = 80, bgColor = '667eea') => {
    const firstLetter = text ? text.charAt(0).toUpperCase() : '?';

    return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Crect width='${width}' height='${height}' fill='%23${bgColor}'/%3E%3Ctext x='50%25' y='50%25' font-size='${Math.floor(height * 0.4)}' fill='white' text-anchor='middle' dominant-baseline='middle' font-weight='bold' font-family='Arial'%3E${firstLetter}%3C/text%3E%3C/svg%3E`;
};

export const getProductPlaceholder = (productName, width = 300, height = 200) => {
    return generatePlaceholder(productName || 'P', width, height, '667eea');
};

export const getCategoryPlaceholder = (categoryName, width = 400, height = 200) => {
    return generatePlaceholder(categoryName || 'C', width, height, '764ba2');
};

export const getCartItemPlaceholder = (itemName, width = 80, height = 80) => {
    return generatePlaceholder(itemName || 'I', width, height, '11998e');
};

export default {
    generatePlaceholder,
    getProductPlaceholder,
    getCategoryPlaceholder,
    getCartItemPlaceholder
};