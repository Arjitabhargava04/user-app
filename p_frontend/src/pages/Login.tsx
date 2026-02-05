import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

type Mode = "login" | "forgot" | "reset";

const Login: React.FC = () => {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const passwordsMismatch =
    mode === "reset" &&
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);
      // Allow both Practice and Team Member users to login
      if (
        data.practitionerType !== "Practice" &&
        data.practitionerType !== "Team Member"
      ) {
        throw new Error("Access denied. Practice or Team Member users only.");
      }

      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("practitionerType", data.practitionerType);
      // 🔹 Store tenantId for tenant isolation in API calls
      localStorage.setItem("tenantId", data.tenantId);
      // 🔹 Store address_id if available (for orders)
      if (data.addressId) {
        localStorage.setItem("addressId", data.addressId);
      }

      navigate("/dashboard");
    } catch (err: unknown) {
      let errorMessage = "Login failed";

      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === "object" && err !== null && "message" in err) {
        errorMessage = String((err as { message: unknown }).message);
      }

      setError(errorMessage);
    }
  };

  // ---------------- FORGOT ----------------
  const handleForgot = async () => {
    setError("");
    setMessage("");

    const res = await fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/forgot-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      },
    );

    const data = await res.json();

    // DEV MODE: backend logs token, or return it
    if (data.token) {
      setToken(data.token);
      setMode("reset");
    } else {
      setMessage("If email exists, reset instructions were sent.");
    }
  };

  // ---------------- RESET ----------------
  const handleReset = async () => {
    if (!token) return;

    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    const res = await fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/reset-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword: password,
        }),
      },
    );

    const data = await res.json();

    if (!res.ok) {
      setError(data.message);
      return;
    }

    setMessage("Password reset successful. Please login.");
    setMode("login");
    setPassword("");
    setConfirmPassword("");
    setToken(null);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* LEFT IMAGE */}
      <div className="w-[70%] relative">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('/src/assets/imgDental.jpg')` }}
        ></div>
      </div>

      {/* RIGHT FORM */}
      <div className="w-[30%] flex items-center justify-center px-8">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold mb-2">
            {mode === "login" && "Practice Login"}
            {mode === "forgot" && "Forgot Password"}
            {mode === "reset" && "Reset Password"}
          </h2>

          <p className="text-gray-600 mb-6">
            {mode === "login" && "Enter your credentials"}
            {mode === "forgot" && "Enter your email"}
            {mode === "reset"}
          </p>

          {error && <p className="text-red-700 mb-3">{error}</p>}
          {message && <p className="text-green-700 mb-3">{message}</p>}

          {/* LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg"
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg"
                required
              />

              <button className="w-full py-3 text-white rounded-lg bg-[#409bc8] hover:bg-[#3587af] transition-colors">
                Login
              </button>

              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-sm text-black-800 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </form>
          )}

          {/* FORGOT */}
          {mode === "forgot" && (
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border rounded-lg"
              />

              <button
                onClick={handleForgot}
                className="w-full py-3 text-white rounded-lg bg-[#409bc8] hover:bg-[#3587af] transition-colors"
              >
                Send Reset
              </button>

              <button
                onClick={() => setMode("login")}
                className="text-sm text-black-800 hover:underline"
              >
                <div className="flex flex-1 items-center  gap-2">
                  <ArrowLeft className="h-2 w-2" />
                  Back to login
                </div>
              </button>
            </div>
          )}
          {mode === "reset" && (
            <div className="space-y-4">
              <input
                type="password"
                placeholder="New Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none
        ${passwordsMismatch ? "border-red-600" : "border-gray-600"}`}
              />

              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none
        ${passwordsMismatch ? "border-red-600" : "border-gray-600"}`}
              />

              {passwordsMismatch && (
                <p className="text-sm text-red-600">Passwords do not match</p>
              )}

              <button
                onClick={handleReset}
                disabled={passwordsMismatch}
                className={`w-full py-3 text-white rounded-lg bg-[#409bc8] hover:bg-[#3587af] transition-colors
                ${passwordsMismatch ? "bg-gray-400 cursor-not-allowed" : "bg-red-800"}`}
              >
                Reset Password
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
