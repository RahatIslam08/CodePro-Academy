import React from 'react';


export default function Modal({ open, onClose, title, children }) {
if (!open) return null;
return (
<div className="fixed inset-0 z-50 flex items-center justify-center">
<div className="fixed inset-0 bg-black/40" onClick={onClose}></div>
<div className="bg-white rounded-lg shadow-lg z-10 w-full max-w-2xl p-6">
<div className="flex justify-between items-center mb-4">
<h3 className="text-lg font-semibold">{title}</h3>
<button onClick={onClose} aria-label="Close" className="text-gray-600">✕</button>
</div>
<div>{children}</div>
</div>
</div>
);
}