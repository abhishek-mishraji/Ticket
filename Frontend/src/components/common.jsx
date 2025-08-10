import React from 'react';

export const Button = ({ children, type = 'button', ...props }) => (
    <button
        type={type}
        className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 transition-colors"
        {...props}
    >
        {children}
    </button>
);

export const Input = ({ label, error, ...props }) => (
    <div className="mb-4">
        {label && (
            <label className="block text-gray-700 text-sm font-bold mb-2">
                {label}
            </label>
        )}
        <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            {...props}
        />
        {error && <p className="text-red-500 text-xs italic mt-1">{error}</p>}
    </div>
);

export const Card = ({ children, title }) => (
    <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        {title && <h2 className="text-xl font-bold mb-4">{title}</h2>}
        {children}
    </div>
);
