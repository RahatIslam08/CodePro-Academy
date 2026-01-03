import React from 'react';


export default function Pagination({ page, setPage, total, perPage }) {
const totalPages = Math.max(1, Math.ceil(total / perPage));
return (
<div className="flex items-center gap-3">
<button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded">Prev</button>
<span className="text-sm">Page {page} / {totalPages}</span>
<button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded">Next</button>
</div>
);
}