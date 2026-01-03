import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
const RegisterModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    password: "",
    email: "",
    role: "student", //always for student...
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || "http://localhost:5000/api"}/auth/register`,
        formData
      );
      console.log(response);
    } catch (error) {
      console.log(error);
    }
  };
  // console.log(formData)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white p-6 rounded-2xl shadow-lg w-96"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <h2 className="text-xl font-semibold mb-4">Register</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                name="name"
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
              <input
                type="email"
                name="email"
                onChange={handleChange}
                placeholder="Email"
                className="w-full border rounded-lg px-3 py-2"
              />
              <input
                type="password"
                placeholder="Password"
                name="password"
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2"
              />
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Sign Up
              </button>
            </form>
            <button
              onClick={onClose}
              className="mt-4 text-gray-500 hover:text-gray-700 text-sm"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
export default RegisterModal;
