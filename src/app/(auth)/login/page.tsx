
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Eye, EyeOff, Sparkles
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Temporary frontend navigation.
    // Real authentication will be integrated later.
    setTimeout(() => {
      setLoading(false);
      router.push("/dashboard");
    }, 800);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090f] px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-10 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white"><Sparkles size={21} /></div>
          <span className="text-xl font-semibold text-white">TeamOS <span className="text-violet-400">AI</span></span>
        </Link>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11121a] p-6 shadow-2xl sm:p-8">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
            <p className="mt-2 text-sm text-zinc-400">Sign in to continue to your workspace.</p>
          </div>

          <button type="button" onClick={() => setError("Google authentication will be connected later.")} className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#171822] py-3 text-sm font-medium text-white hover:bg-white/[0.06]">
            <span className="font-bold text-base">G</span> Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3"><div className="h-px flex-1 bg-white/10" /><span className="text-xs text-zinc-500">OR CONTINUE WITH EMAIL</span><div className="h-px flex-1 bg-white/10" /></div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">Email address</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between"><label className="text-sm text-zinc-300">Password</label><Link href="#" className="text-xs text-violet-400 hover:text-violet-300">Forgot password?</Link></div>
              <div className="relative">
                <input required minLength={6} type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 pr-12 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>

            {error && <p className="text-sm text-amber-400">{error}</p>}

            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60">{loading ? "Signing in..." : "Sign in"} {!loading && <ArrowRight size={17} />}</button>
          </form>

          <p className="mt-7 text-center text-sm text-zinc-400">Don't have an account? <Link href="/signup" className="font-medium text-violet-400 hover:text-violet-300">Create account</Link></p>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">By continuing, you agree to our Terms of Service and Privacy Policy.</p>
      </div>
    </main>
  );
}
