import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/api";
import { setToken } from "../lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token } = await login(username, password);
      setToken(token);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-2xl border border-stone/40 bg-cream p-9 shadow-[0_1px_24px_rgba(30,14,6,0.06)]"
      >
        <p className="font-serif text-2xl italic leading-none text-ink">Ishaan</p>
        <p className="mb-7 mt-1.5 flex items-center gap-1.5 text-[10px] font-medium tracking-[0.25em] text-stone-text">
          <span className="h-[3px] w-[3px] rounded-full bg-accent/70" />
          PRICING ADMIN
        </p>

        <label className="mb-4 flex flex-col gap-1.5 text-sm text-ink">
          Username
          <input
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2.5 outline-none transition-colors focus:border-ink"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
        </label>
        <label className="mb-6 flex flex-col gap-1.5 text-sm text-ink">
          Password
          <input
            type="password"
            className="rounded-lg border border-stone/50 bg-bg-warm px-3 py-2.5 outline-none transition-colors focus:border-ink"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-ink px-3 py-2.5 text-sm font-medium tracking-wide text-cream transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
