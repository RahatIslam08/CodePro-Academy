import { useState } from "react";
import axios from "axios";

const TeacherRegistration = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "teacher"
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/auth/register`,
        formData
      );
      alert("Teacher added successfully!");
      console.log(response.data);
    } catch (error) {
      console.error(error);
      alert("Error adding teacher");
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">Add Teacher</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="text" name="name" placeholder="Name" onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <input type="email" name="email" placeholder="Email" onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <input type="password" name="password" placeholder="Password" onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Register Teacher</button>
      </form>
    </div>
  );
};

export default TeacherRegistration;