import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import TeacherForm from './TeacherForm';
import TeacherRow from './TeacherRow';
import Pagination from './Pagination';
import axios from "axios";

const AdminDashboard = () => {
  // ✅ Existing states
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [saving, setSaving] = useState(false);

  // ✅ New state for departments
  const [departments, setDepartments] = useState([]);

  // ✅ Fetch teachers
  const fetchTeachers = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/teachers?page=${page}`);
      setTeachers(res.data.teachers);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error("Error fetching teachers", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch departments dynamically
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get("/admin/departments"); // replace with your backend endpoint
        setDepartments(res.data.departments || []);
      } catch (err) {
        console.error("Error fetching departments", err);
      }
    };
    fetchDepartments();
  }, []);

  // ✅ Fetch teachers when page changes
  useEffect(() => {
    fetchTeachers(page);
  }, [page]);

  // ✅ Add or update teacher
  const handleSave = async (data) => {
  try {
    setSaving(true); // start saving
    const apiUrl = `${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/auth/create-teacher/`;
    if (selectedTeacher) {
      await axios.post(apiUrl, data);
    } else {
      await axios.post(apiUrl, data);
    }
    fetchTeachers(page);
    setShowForm(false);
    setSelectedTeacher(null);
  } catch (error) {
    console.error("Error saving teacher", error);
  } finally {
    setSaving(false); // stop saving
  }
};

  // ✅ Delete teacher
  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/teachers/${id}`);
      fetchTeachers(page);
    } catch (error) {
      console.error("Error deleting teacher", error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
        onClick={() => setShowForm(true)}
      >
        Add Teacher
      </button>

      {showForm && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
      <TeacherForm
        initial={selectedTeacher || {}}
        onCancel={() => {
          setShowForm(false);
          setSelectedTeacher(null);
        }}
        onSave={handleSave}
        saving={saving}
        departments={departments}
      />
    </div>
  </div>
)}


      {loading ? (
        <p>Loading teachers...</p>
      ) : (
        <table className="w-full border">
  <thead>
    <tr className="bg-gray-200">
      <th className="border px-4 py-2">Name</th>
      <th className="border px-4 py-2">Email</th>
      <th className="border px-4 py-2">Role</th>
      <th className="border px-4 py-2">Department</th> {/* new */}
      <th className="border px-4 py-2">Actions</th>
    </tr>
  </thead>
  <tbody>
    {teachers.map((teacher) => (
      <TeacherRow
        key={teacher._id}
        teacher={teacher}
        onEdit={() => {
          setSelectedTeacher(teacher);
          setShowForm(true);
        }}
        onDelete={() => handleDelete(teacher._id)}
      />
    ))}
  </tbody>
</table>

      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AdminDashboard;
 