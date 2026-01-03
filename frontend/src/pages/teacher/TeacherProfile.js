import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../../components/ui/button";

const TeacherProfile = () => {
  const { user, logout } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    contactNumber: "",
    bio: "",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/teacher/profile`
        );
        const t = res.data.teacher;
        setForm({
          name: t?.name || "",
          email: t?.email || "",
          contactNumber: t?.contactNumber || "",
          bio: t?.bio || "",
        });
      } catch (err) {
        console.error("Failed to load teacher profile", err);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = (field, value) => {
    setPasswords((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(
        `${process.env.REACT_APP_API_URL}/teacher/profile`,
        form
      );
    } catch (err) {
      console.error("Update teacher profile failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">Profile</h1>
        <p className="text-sm text-gray-500">
          Manage your personal information and account security.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
          <h2 className="text-sm font-semibold text-gray-700">
            Basic Information
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-gray-600 mb-1">Name</label>
              <input
                type="text"
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-gray-600 mb-1">Email</label>
              <input
                type="email"
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-gray-600 mb-1">
                Contact Number
              </label>
              <input
                type="text"
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={form.contactNumber}
                onChange={(e) =>
                  handleChange("contactNumber", e.target.value)
                }
              />
            </div>
            <div>
              <label className="block text-gray-600 mb-1">Bio</label>
              <textarea
                className="w-full border rounded-md px-3 py-2 text-sm"
                rows={3}
                value={form.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="bg-white rounded-lg shadow-sm border p-4 space-y-4">
          <h2 className="text-sm font-semibold text-gray-700">
            Change Password
          </h2>
          <p className="text-xs text-gray-500">
            Password change endpoint is not fully implemented; this section is
            a placeholder UI.
          </p>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-gray-600 mb-1">
                Current Password
              </label>
              <input
                type="password"
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={passwords.currentPassword}
                onChange={(e) =>
                  handlePasswordChange("currentPassword", e.target.value)
                }
              />
            </div>
            <div>
              <label className="block text-gray-600 mb-1">New Password</label>
              <input
                type="password"
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={passwords.newPassword}
                onChange={(e) =>
                  handlePasswordChange("newPassword", e.target.value)
                }
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={logout}
            disabled={!user}
          >
            Logout
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TeacherProfile;


