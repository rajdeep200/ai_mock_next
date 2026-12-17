"use client";

import Link from "next/link";
import Image from "next/image";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default function HomeHeader() {
  return (
    <header className="top">
      <div className="wrap">
        <Link href="/" className="logo" aria-label="MockQube home">
          <Image src="/mockqubelogo.png" alt="" width={26} height={30} priority />
          MockQube
        </Link>
        <nav className="main" aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#plans">Pricing</a>
          <Link href="/history">History</Link>
          <a href="#faq">FAQ</a>
          <Link href="/blog">Blog</Link>
          <SignedOut>
            <SignInButton forceRedirectUrl="/dashboard">
              <button className="btn ghost" data-track="signin_clicked" data-track-where="header">Sign in</button>
            </SignInButton>
            <Link href="/start-interview" className="btn" data-track="cta_click" data-track-where="header">Start free</Link>
          </SignedOut>
          <SignedIn>
            <Link href="/dashboard" className="nav-dash" data-track="cta_click" data-track-where="header_dashboard">Dashboard</Link>
            <Link href="/start-interview" className="btn" data-track="cta_click" data-track-where="header_signed_in">Start session</Link>
            <UserButton />
          </SignedIn>
        </nav>
      </div>
    </header>
  );
}
