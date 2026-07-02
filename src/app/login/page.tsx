"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Wrong password.");
        setLoading(false);
        return;
      }
      const next = params.get("next") || "/";
      router.push(next);
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cork px-4">
      <form
        onSubmit={submit}
        className="bg-paper rounded-2xl shadow-floaty p-8 w-full max-w-sm text-center border border-black/10"
      >
        <Heart className="mx-auto mb-2 text-rose" fill="#D9534F" size={32} />
        <h1 className="font-hand text-4xl font-bold text-[#5C3A21] mb-1">Our Corkboard</h1>
        <p className="text-sm text-ink/60 mb-6">A private space for the two of us.</p>
        <input
          type="password"
          autoFocus
          placeholder="Enter our password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-black/15 rounded-full px-4 py-2.5 text-sm mb-3 outline-none focus:border-rose"
        />
        {error && <p className="text-rose text-xs mb-3">{error}</p>}
        <button
          type="submit"
          disabled={loading || !password}
          className="w-full bg-rose text-white rounded-full py-2.5 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Come in
        </button>
      </form>
    </div>
  );
}
