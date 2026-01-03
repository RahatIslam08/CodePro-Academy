import React, { useEffect, useState } from 'react';

export default function TeacherForm({ 
  initial = {}, 
  onCancel, 
  onSave, 
  saving, 
  departments = [] // dynamic department list passed from parent
}) {
  const [name, setName] = useState(initial.name || '');
  const [email, setEmail] = useState(initial.email || '');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState( 'IT');
  const [error, setError] = useState(null);
  const role = 'teacher'; // fixed role

  useEffect(() => {
    setName(initial.name || '');
    setEmail(initial.email || '');
    setDepartment( 'IT');
    setPassword('');
    setError(null);
  }, [initial]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!name || !email) return setError('Name and email are required');
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return setError('Invalid email address');

    // Password required for new teacher
    if (!initial._id && (!password || password.length < 6)) 
      return setError('Password must be at least 6 characters');

    // Save data
    onSave({ name, email, password: password || undefined, role, department });
    
    // Clear password after save
    setPassword('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-600">{error}</div>}

      <div>
        <label className="block text-sm font-medium">Full Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="Enter full name"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder="Enter email"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium">
          Password {initial._id ? "(leave blank to keep current)" : ''}
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-2 rounded"
          placeholder={initial._id ? 'Leave blank to keep current' : 'Enter temporary password'}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Role</label>
        <input
          type="text"
          value={role}
          disabled
          className="w-full border p-2 rounded bg-gray-100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Department (optional)</label>
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="w-full border p-2 rounded"
        >
          <option value="">Select department (optional)</option>
          {departments.map((d) => (
            <option key={d.id || d.name} value={d.name}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border rounded"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}