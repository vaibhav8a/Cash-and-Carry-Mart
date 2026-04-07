import React from 'react';
import { useCart } from '../contexts/CartContext';

const CartDebug = () => {
    const { cart } = useCart();

    return (
        <div style={{
            position: 'fixed',
            top: '10px',
            right: '10px',
            background: '#f8f9fa',
            border: '1px solid #dee2e6',
            padding: '10px',
            borderRadius: '5px',
            fontSize: '12px',
            maxWidth: '300px',
            zIndex: 9999
        }}>
            <strong>Cart Debug:</strong>
            <br />
            <strong>Cart exists:</strong> {cart ? 'Yes' : 'No'}
            <br />
            <strong>Cart length:</strong> {cart ? cart.length : 'N/A'}
            <br />
            <strong>Cart data:</strong>
            <pre style={{ fontSize: '10px', maxHeight: '200px', overflow: 'auto' }}>
                {cart ? JSON.stringify(cart, null, 1) : 'null'}
            </pre>
        </div>
    );
};

export default CartDebug;