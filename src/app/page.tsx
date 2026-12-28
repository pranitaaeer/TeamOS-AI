
"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  ChevronRight,
  CircleDot,
  Command,
  Code2,
  Layers3,
  Menu,
  MessageSquare,
  Network,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
  Zap,
  CalendarDays,
  Search,
  Plus,
  Bell,
  LayoutDashboard,
  FolderKanban,
  Users,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI that understands your work",
    description:
      "Your meetings, tasks, documents and conversations become connected context that AI can actually reason about.",
  },
  {
    icon: Network,
    title: "See the bigger picture",
    description:
      "Visualize project dependencies, discover blockers and understand how one delay impacts your entire team.",
  },
  {
    icon: Workflow,
    title: "From brief to execution",
    description:
      "Turn messy product briefs into structured projects, actionable tasks and realistic timelines.",
  },
  {
    icon: MessageSquare,
    title: "Conversations with context",
    description:
      "Ask questions about your workspace and get answers grounded in your team's actual activity.",
  },
  {
    icon: ShieldCheck,
    title: "Human-approved actions",
    description:
      "AI can recommend and prepare actions, while your team stays in control of every important decision.",
  },
  {
    icon: Zap,
    title: "Everything connected",
    description:
      "Bring projects, meetings, documents and code activity into one intelligent workspace.",
  },
];

const activities = [
  {
    name: "Payment integration",
    detail: "Backend dependency delayed",
    status: "At risk",
    color: "text-amber-400",
  },
  {
    name: "Authentication",
    detail: "Implementation completed",
    status: "Done",
    color: "text-emerald-400",
  },
  {
    name: "Checkout testing",
    detail: "Waiting for payment API",
    status: "Blocked",
    color: "text-red-400",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");

  return (
    <main className="min-h-screen overflow-hidden bg-[#08090d] text-white selection:bg-violet-500/30">
      {/* NAVBAR */}
      <nav className="fixed top-0 z-50 w-full border-b border-white/[0.07] bg-[#08090d]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/20">
              <Command size={21} />
            </div>
            <span className="text-xl font-semibold tracking-tight">
              TeamOS<span className="text-violet-400">.</span>
            </span>
          </a>

          <div className="hidden items-center gap-9 text-sm text-zinc-400 md:flex">
            <a href="#features" className="transition hover:text-white">Features</a>
            <a href="#workflow" className="transition hover:text-white">How it works</a>
            <a href="#integrations" className="transition hover:text-white">Integrations</a>
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <a href="/login" className="text-sm text-zinc-300 hover:text-white">
              Log in
            </a>
            <a
              href="/signup"
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-violet-100"
            >
              Get started <ArrowUpRight size={16} />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-white/10 p-2 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 bg-[#0d0e14] p-6 md:hidden">
            <div className="flex flex-col gap-5 text-sm text-zinc-300">
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#workflow" onClick={() => setMenuOpen(false)}>How it works</a>
              <a href="#integrations" onClick={() => setMenuOpen(false)}>Integrations</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
              <a href="/login">Log in</a>
              <a href="/signup" className="rounded-lg bg-violet-600 p-3 text-center text-white">
                Get started
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative px-6 pb-20 pt-40 lg:px-10 lg:pb-28 lg:pt-48">
        <div className="pointer-events-none absolute left-1/2 top-10 -z-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-700/[0.12] blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-8 flex w-fit items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2 text-xs text-violet-300"
          >
            <Sparkles size={14} />
            Introducing the intelligent workspace
            <ChevronRight size={14} />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl font-semibold leading-[1.12] tracking-[-0.055em] sm:text-6xl lg:text-[82px]"
          >
            Your team's work.
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Finally connected.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mx-auto mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg"
          >
            Meetings, projects, documents and conversations in one intelligent
            workspace. Let AI understand what your team is doing and what needs
            to happen next.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="/signup"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-semibold shadow-xl shadow-violet-600/20 transition hover:-translate-y-1 hover:bg-violet-500 sm:w-auto"
            >
              Start building for free <ArrowRight size={17} />
            </a>
            <a
              href="#workflow"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-7 py-3.5 text-sm font-medium transition hover:bg-white/[0.07] sm:w-auto"
            >
              <Play size={15} /> Explore the platform
            </a>
          </motion.div>

          <p className="mt-5 text-xs text-zinc-600">
            One workspace. Complete context. Smarter decisions.
          </p>
        </div>

        {/* DASHBOARD PREVIEW */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto mt-20 max-w-6xl"
        >
          <div className="absolute -inset-5 rounded-3xl bg-violet-600/[0.10] blur-3xl" />

          <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101117] shadow-2xl shadow-black/50">
            <div className="flex h-12 items-center gap-2 border-b border-white/[0.07] px-5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              <div className="mx-auto rounded-md border border-white/[0.06] bg-white/[0.03] px-16 py-1 text-[10px] text-zinc-600">
                app.teamos.ai
              </div>
            </div>

            <div className="grid min-h-[420px] grid-cols-1 md:grid-cols-[190px_1fr]">
              {/* SIDEBAR */}
              <aside className="hidden border-r border-white/[0.07] p-4 md:block">
                <div className="mb-8 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600">
                    <Command size={15} />
                  </div>
                  <span className="text-sm font-semibold">TeamOS</span>
                </div>

                <p className="mb-3 text-[9px] font-semibold uppercase tracking-widest text-zinc-600">
                  Workspace
                </p>
                {[
                  [LayoutDashboard, "Overview"],
                  [FolderKanban, "Projects"],
                  [Users, "Team"],
                  [CalendarDays, "Meetings"],
                ].map(([Icon, label]: any) => (
                  <div key={label} className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs ${label === "Overview" ? "bg-violet-500/10 text-violet-300" : "text-zinc-500"}`}>
                    <Icon size={15} /> {label}
                  </div>
                ))}
              </aside>

              {/* DASHBOARD CONTENT */}
              <div className="p-5 sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-zinc-500">MONDAY, DECEMBER 28</p>
                    <h3 className="mt-2 text-xl font-semibold">Good morning, Alex</h3>
                    <p className="mt-1 text-xs text-zinc-500">Here's what's happening with your team.</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-lg border border-white/10 p-2 text-zinc-400"><Search size={15}/></button>
                    <button className="rounded-lg border border-white/10 p-2 text-zinc-400"><Bell size={15}/></button>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-3 gap-3">
                  {[
                    ["Active projects", "12", "+2 this month"],
                    ["Tasks completed", "84", "This month"],
                    ["At-risk tasks", "03", "Needs attention"],
                  ].map(([label, value, sub]) => (
                    <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
                      <p className="text-[9px] text-zinc-500 sm:text-xs">{label}</p>
                      <p className="mt-2 text-xl font-semibold sm:text-2xl">{value}</p>
                      <p className="mt-1 text-[9px] text-zinc-600">{sub}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                  <div className="rounded-xl border border-white/[0.07] p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-xs font-semibold">Project activity</p>
                      <span className="text-[10px] text-zinc-500">View all</span>
                    </div>
                    {activities.map((item) => (
                      <div key={item.name} className="flex items-center justify-between border-b border-white/[0.05] py-3 last:border-0">
                        <div>
                          <p className="text-xs font-medium">{item.name}</p>
                          <p className="mt-1 text-[9px] text-zinc-600">{item.detail}</p>
                        </div>
                        <span className={`text-[10px] ${item.color}`}>{item.status}</span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.12] to-indigo-500/[0.03] p-4">
                    <div className="flex items-center gap-2 text-violet-300">
                      <Sparkles size={15}/>
                      <p className="text-xs font-semibold">TeamOS Intelligence</p>
                    </div>
                    <p className="mt-4 text-sm font-semibold">A potential blocker detected</p>
                    <p className="mt-2 text-[10px] leading-5 text-zinc-400">
                      Payment API delays may affect checkout testing. Three
                      downstream tasks could be impacted.
                    </p>
                    <div className="mt-5 flex items-center gap-2 text-[10px] font-medium text-violet-300">
                      Review suggested actions <ArrowUpRight size={13}/>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[10px] text-zinc-600">
            Illustrative product preview · Sample workspace data
          </p>
        </motion.div>
      </section>

      {/* TRUST STRIP */}
      <section id="integrations" className="border-y border-white/[0.06] py-10">
        <p className="mb-7 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-600">
          Everything your team needs, connected in one place
        </p>
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-x-14 gap-y-7 px-6 text-sm font-semibold text-zinc-500">
          <span className="flex items-center gap-2"><Code2 size={19}/> GitHub</span>
          <span className="flex items-center gap-2"><MessageSquare size={19}/> Slack</span>
          <span className="flex items-center gap-2"><CalendarDays size={19}/> Calendar</span>
          <span className="flex items-center gap-2"><Layers3 size={19}/> Documents</span>
          <span className="flex items-center gap-2"><BrainCircuit size={19}/> AI Models</span>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-6 py-28 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              More than project management
            </p>
            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Your workspace,
              <span className="text-zinc-500"> with a brain.</span>
            </h2>
            <p className="mt-5 leading-7 text-zinc-400">
              Traditional tools store information. TeamOS connects it, understands
              it and helps your team act on it.
            </p>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.015] p-7 transition duration-300 hover:-translate-y-1 hover:border-violet-500/30 hover:bg-violet-500/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400 transition group-hover:bg-violet-500 group-hover:text-white">
                  <feature.icon size={21}/>
                </div>
                <h3 className="mt-7 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {feature.description}
                </p>
                <div className="mt-6 flex items-center gap-2 text-xs font-medium text-violet-400 opacity-0 transition group-hover:opacity-100">
                  Explore feature <ArrowRight size={14}/>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="border-y border-white/[0.06] bg-[#0c0d13] px-6 py-28 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              Intelligence in action
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              From messy briefs
              <br/>
              to clear execution.
            </h2>
            <p className="mt-6 leading-8 text-zinc-400">
              Give TeamOS a product brief. It understands the goals, creates
              a project plan, connects dependencies and helps your team see
              what's getting in the way.
            </p>

            <div className="mt-9 space-y-5">
              {[
                "Understand unstructured project requirements",
                "Generate structured tasks and dependencies",
                "Identify blockers and downstream risks",
                "Recommend actions with human approval",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-500/15 text-violet-400">
                    <Check size={12}/>
                  </div>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#11121a] p-6 shadow-2xl shadow-black/30 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-5">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-violet-400"/>
                <span className="text-sm font-semibold">AI Project Planner</span>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] text-emerald-400">
                Ready
              </span>
            </div>
            <p className="mt-6 text-xs text-zinc-500">YOUR PROJECT BRIEF</p>
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-black/20 p-4 text-sm leading-7 text-zinc-400">
              Launch our new e-commerce platform in 30 days. We need user
              authentication, payment integration, product management and
              an admin dashboard.
            </div>
            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/[0.08]"/>
              <Sparkles size={16} className="text-violet-400"/>
              <div className="h-px flex-1 bg-white/[0.08]"/>
            </div>
            <p className="mb-4 text-xs font-semibold text-zinc-300">GENERATED PROJECT PLAN</p>
            {[
              ["01", "Authentication", "4 tasks"],
              ["02", "Payment integration", "6 tasks"],
              ["03", "Product management", "5 tasks"],
              ["04", "Admin dashboard", "7 tasks"],
            ].map(([num, title, tasks]) => (
              <div key={num} className="mb-2 flex items-center gap-4 rounded-lg border border-white/[0.05] bg-white/[0.02] p-3">
                <span className="text-xs text-violet-400">{num}</span>
                <span className="flex-1 text-xs font-medium">{title}</span>
                <span className="text-[10px] text-zinc-500">{tasks}</span>
                <CircleDot size={14} className="text-zinc-600"/>
              </div>
            ))}
            <div className="mt-5 rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                <BrainCircuit size={15}/> AI Insight
              </div>
              <p className="mt-2 text-xs leading-6 text-zinc-400">
                Payment integration is a critical dependency for checkout testing.
                Schedule it before the testing phase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="relative overflow-hidden px-6 py-28 text-center">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[120px]"/>
        <div className="relative mx-auto max-w-3xl">
          <Sparkles size={27} className="mx-auto text-violet-400"/>
          <h2 className="mt-7 text-4xl font-semibold tracking-tight sm:text-6xl">
            Give your team
            <br/>
            <span className="text-violet-400">a smarter way to work.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl leading-7 text-zinc-400">
            Bring your team's work together and let intelligence move your projects forward.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = `/signup?email=${encodeURIComponent(email)}`;
            }}
            className="mx-auto mt-9 flex max-w-md flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="Enter your work email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600"
            />
            <button className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500">
              Get started <ArrowRight size={15}/>
            </button>
          </form>
          <p className="mt-4 text-[11px] text-zinc-600">
            No credit card required · Built for modern teams
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] px-6 py-9 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <a href="#" className="flex items-center gap-2 text-lg font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600">
              <Command size={17}/>
            </div>
            TeamOS<span className="text-violet-400">.</span>
          </a>
          <p className="text-xs text-zinc-600">
            © 2026 TeamOS AI. Intelligent work starts here.
          </p>
          <div className="flex gap-6 text-xs text-zinc-500">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#workflow" className="hover:text-white">About</a>
            <a href="mailto:hello@teamos.ai" className="hover:text-white">Contact</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
