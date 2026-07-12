import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import toast from "react-hot-toast";

export const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    employeeId: "",
    password: "",
    department: "",
    designation: "",
    role: "Driver", // Default
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
      toast.success("Registration successful!");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-8 shadow-2xl border border-gray-800">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-white">Create an account</h2>
        <p className="mt-2 text-sm text-textMuted">Join TransitOps today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Full Name" name="name" value={formData.name} onChange={handleChange} required />
          <Input label="Employee ID" name="employeeId" value={formData.employeeId} onChange={handleChange} required />
        </div>
        
        <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} required />
        
        <div className="grid grid-cols-2 gap-4">
          <Input label="Phone" name="phone" value={formData.phone} onChange={handleChange} required />
          <div className="w-full">
            <label className="mb-1 block text-sm font-medium text-textMuted">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="flex h-10 w-full rounded-md border border-gray-700 bg-card px-3 py-2 text-sm text-textBase focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Admin">Admin</option>
              <option value="Fleet Manager">Fleet Manager</option>
              <option value="Driver">Driver</option>
              <option value="Safety Officer">Safety Officer</option>
              <option value="Financial Analyst">Financial Analyst</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Department" name="department" value={formData.department} onChange={handleChange} required />
          <Input label="Designation" name="designation" value={formData.designation} onChange={handleChange} required />
        </div>

        <Input label="Password" type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} />

        <Button type="submit" className="w-full mt-4" isLoading={loading}>
          Sign up
        </Button>

        <p className="text-center text-sm text-textMuted mt-4">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:text-blue-400">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
};
