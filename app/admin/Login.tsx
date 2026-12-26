"use client";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { request } from "@/lib/request";
import "./login.css";

import { SiteLink } from "@/app/SiteLink";
export default function Login() {
  const [visible, toggle] = useState(false);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  return (
    <main className="ownerGate">
      <form
        method="post"
        action="/api/login"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const values = Object.fromEntries(new FormData(e.currentTarget));
          report("");
          wait(true);
          try {
            await request("login", values);
            location.replace("/admin");
          } catch (err) {
            report(
              err instanceof Error ? err.message : "Sign-in failed. Try again.",
            );
            wait(false);
          }
        }}
      >
        <SiteLink href="/" className="ownerBrand">
          <img width="36" height="36" src="/favicon.svg" alt="" />
          Kushal Aleti
        </SiteLink>
        <div className="ownerLabel">
          <LockKeyhole size={14} /> Private workspace
        </div>
        <h1>Portfolio studio</h1>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
        />
        <label htmlFor="password">Password</label>
        <div className="passInput">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={256}
          />
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => toggle(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="signIn" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
          <ArrowRight size={18} />
        </button>
        <SiteLink className="returnLink" href="/">
          Back to portfolio
        </SiteLink>
      </form>
    </main>
  );
}
