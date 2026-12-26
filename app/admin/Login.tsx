"use client";
import { SiteImage } from "@/app/SiteImage";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { request } from "@/lib/request";
import "./login.css";

import { SiteLink } from "@/app/SiteLink";
export default function Login() {
  const [visible, toggle] = useState(false);
  const [pending, challenge] = useState(false);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  return (
    <main className="ownerGate">
      <form
        method="post"
        action={pending ? "/api/verify" : "/api/login"}
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const values = Object.fromEntries(new FormData(e.currentTarget));
          report("");
          wait(true);
          try {
            if (!pending) {
              await request("login", {
                ...values,
                remember: values.remember === "on",
              });
              challenge(true);
              wait(false);
              return;
            }
            await request("verify", { code: values.code });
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
          <SiteImage width={36} height={26} src="/favicon.svg" alt="" />
          Kushal Aleti
        </SiteLink>
        <div className="ownerLabel">
          <LockKeyhole size={14} /> Private workspace
        </div>
        <h1>Portfolio studio</h1>
        {pending ? (
          <div className="codeEntry">
            <p>
              Enter the six-digit code sent to the owner’s email. It expires in
              10 minutes.
            </p>
            <label htmlFor="code">Verification code</label>
            <input
              autoFocus
              id="code"
              type="text"
              required
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              name="code"
            />
            <button
              type="button"
              className="again"
              disabled={busy}
              onClick={() => {
                challenge(false);
                report("");
              }}
            >
              Start again or request a new code
            </button>
          </div>
        ) : (
          <>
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
            <label className="remember">
              <input type="checkbox" name="remember" />
              Remember me for 21 days
            </label>
            <p className="policy">
              Otherwise you stay signed in for 7 days. Signing in here signs you
              out on other devices.
            </p>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="signIn" type="submit" disabled={busy}>
          {busy
            ? "Please wait…"
            : pending
              ? "Verify and sign in"
              : "Email me a code"}
          <ArrowRight size={18} />
        </button>
        <SiteLink className="returnLink" href="/">
          Back to portfolio
        </SiteLink>
      </form>
    </main>
  );
}
