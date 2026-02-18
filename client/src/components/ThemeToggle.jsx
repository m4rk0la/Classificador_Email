import React from 'react';

function ThemeToggle({ isDarkMode, onToggle }) {
    return (
        <button
            className={`btn ${isDarkMode ? 'btn-light' : 'btn-dark'} btn-sm position-fixed`}
            style={{ top: '20px', right: '20px', zIndex: 1000 }}
            onClick={onToggle}
            title={isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
        >
            {isDarkMode ? '☀️' : '🌙'}
        </button>
    );
}

export default ThemeToggle;
