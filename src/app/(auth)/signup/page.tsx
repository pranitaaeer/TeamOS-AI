
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Eye, EyeOff, Sparkles
} from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    // Temporary frontend navigation.
    // Real account creation will be connected later.
    setTimeout(() => {
      setLoading(false);
      router.push("/dashboard");
    }, 800);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090f] px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white"><Sparkles size={21} /></div>
          <span className="text-xl font-semibold text-white">TeamOS <span className="text-violet-400">AI</span></span>
        </Link>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11121a] p-6 shadow-2xl sm:p-8">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-semibold text-white">Create your account</h1>
            <p className="mt-2 text-sm text-zinc-400">Start building better workflows with TeamOS AI.</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">Full name</label>
              <input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">Email address</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">Password</label>
              <div className="relative">
                <input required minLength={8} type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 pr-12 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">Confirm password</label>
              <input required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" className="w-full rounded-xl border border-white/10 bg-[#0b0c12] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500" />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <label className="flex items-start gap-2 pt-1 text-xs leading-5 text-zinc-500">
              <input required type="checkbox" className="mt-1 accent-violet-500" />
              I agree to the Terms of Service and Privacy Policy.
            </label>

            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60">{loading ? "Creating account..." : "Create account"} {!loading && <ArrowRight size={17} />}</button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">Already have an account? <Link href="/login" className="font-medium text-violet-400 hover:text-violet-300">Sign in</Link></p>
        </div>
      </div>
    </main>
  );
}
