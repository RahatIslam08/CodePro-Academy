import React from 'react';


export default function TeacherRow({ teacher, onEdit, onDelete }) {
return (
<tr className="odd:bg-white even:bg-gray-50">
<td className="p-2">{teacher.name}</td>
<td className="p-2">{teacher.email}</td>
<td className="p-2">{teacher.role}</td>
<td className="border px-4 py-2">{teacher.department || "-"}</td>
<td className="p-2 text-right space-x-2">
<button onClick={() => onEdit(teacher)} className="px-3 py-1 border rounded text-sm">Edit</button>
<button onClick={() => onDelete(teacher)} className="px-3 py-1 border rounded text-sm text-red-600">Delete</button>
</td>
</tr>
);
}