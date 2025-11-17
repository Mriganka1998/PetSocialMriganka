"use client";
import { useState } from "react";
import { supabase } from "@/config/supabase/supabase.client";
import { useRouter } from "next/navigation";
import { verifyPassword } from "@/utils/passwordHash";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const trimmedEmail = email.trim().toLowerCase();

    try {
      // 1. Fetch the admin by email
      const { data: admin, error: fetchErr } = await supabase
        .from("super_admin")
        .select("*")
        .eq("email", trimmedEmail)
        .single();

      if (fetchErr || !admin) {
        setError("Admin does not exist");
        setLoading(false);
        return;
      }

      // 2. Check if active
      if (!admin.is_active) {
        setError("Account is deactivated");
        setLoading(false);
        return;
      }

      // 3. Validate password
      const isValidPassword = await verifyPassword(
        password,
        admin.password_hash
      );

      if (!isValidPassword) {
        setError("Invalid password");
        setLoading(false);
        return;
      }

      // 4. Store admin info in localStorage
      localStorage.setItem(
        "adminUser",
        JSON.stringify({
          id: admin.id,
          email: admin.email,
          role: admin.role,
        })
      );

      // 5. Redirect
      router.replace("/superadmin");
    } catch (err: any) {
      setError("Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">
          Super Admin Login
        </h1>

        {error && (
          <p className="text-red-600 bg-red-100 p-2 rounded mb-4">{error}</p>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 border rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 border rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-3 rounded"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
