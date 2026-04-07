// Simple fallback image component - no external requests
export const ProductImage = ({ src, alt, ...props }) => {
    const handleError = (e) => {
        e.target.onerror = null;
        e.target.style.backgroundColor = '#667eea';
        e.target.style.display = 'flex';
        e.target.style.alignItems = 'center';
        e.target.style.justifyContent = 'center';
        e.target.style.color = 'white';
        e.target.style.fontSize = '48px';
        e.target.style.fontWeight = 'bold';
        e.target.innerHTML = alt ? alt.charAt(0).toUpperCase() : '?';
    };

    return <img src={src} alt={alt} onError={handleError} {...props} />;
};

export default ProductImage;