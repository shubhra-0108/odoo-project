import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import toast from "react-hot-toast";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-card p-8 shadow-2xl border border-gray-800">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-white">Sign in to your account</h2>
        <p className="mt-2 text-sm text-textMuted">
          Welcome back to TransitOps
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 rounded border-gray-700 bg-gray-800 text-primary focus:ring-primary focus:ring-offset-background"
            />
            <label htmlFor="remember-me" className="ml-2 block text-sm text-textMuted">
              Remember me
            </label>
          </div>
          <div className="text-sm">
            <a href="#" className="font-medium text-primary hover:text-blue-400">
              Forgot password?
            </a>
          </div>
        </div>

        <Button type="submit" className="w-full" isLoading={loading}>
          Sign in
        </Button>

        <p className="text-center text-sm text-textMuted">
          Don't have an account?{" "}
          <Link to="/register" className="font-medium text-primary hover:text-blue-400">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
};
