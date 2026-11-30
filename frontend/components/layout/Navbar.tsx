"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, Shield, Gavel, Cpu, FlaskConical, History, Settings, Menu, X, Play } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Scale },
    { href: "/trial/new/plaintiff", label: "Start Trial", icon: Gavel },
    { href: "/prompt-lab", label: "Prompt Lab", icon: FlaskConical },
    { href: "/history", label: "History", icon: History },
    { href: "/how-it-works", label: "How It Works", icon: Cpu },
    { href: "/settings", label: "System Status", icon: Settings },
  ];

  return (
    <header className="border-b border-surface-border bg-background/90 backdrop-blur-md sticky top-[33px] z-40 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-surface-elevated border border-amber-500/30 flex items-center justify-center group-hover:border-amber-400 transition-colors shadow-inner overflow-hidden p-0.5">
              <img
                src="/logo.svg"
                alt="AI Courtroom Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-bold tracking-tight text-slate-100 flex items-center gap-2 text-base">
                AI COURTROOM
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-subtle border border-surface-border text-slate-400">
                  v1.0
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium tracking-wide">
                Three AI Minds. Two Sides. One Verdict.
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href || (item.href.includes("/trial/new") && pathname.includes("/trial/new"));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                      : "text-slate-300 hover:text-slate-100 hover:bg-surface-subtle"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-amber-400" : "text-slate-400"}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/trial/new/plaintiff"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-amber-500/10 active:scale-95"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Commence Trial
            </Link>
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-surface-subtle"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-surface-border bg-surface px-4 pt-3 pb-6 space-y-2">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-surface-elevated text-amber-300 border border-amber-500/30"
                    : "text-slate-300 hover:text-slate-100 hover:bg-surface-subtle"
                }`}
              >
                <Icon className="w-4 h-4 text-slate-400" />
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3">
            <Link
              href="/trial/new/plaintiff"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-all shadow-md"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Start New Trial
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

