import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs";

export default function HomePage() {
  return (
    <main className="shell">
      <section className="container">
        <div className="card" style={{ padding: 40 }}>
          <p className="muted" style={{ marginTop: 0 }}>
            SDV Practice
          </p>
          <h1 style={{ maxWidth: 680, fontSize: 48, lineHeight: 1.05 }}>
            Test your Rust CRUD APIs with Clerk authentication.
          </h1>
          <p className="muted" style={{ maxWidth: 640, fontSize: 18 }}>
            Sign in or create an account first. After authentication, you can
            list, create, update, and delete users through your Axum backend.
          </p>

          <div className="row" style={{ marginTop: 28 }}>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="button">Login</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="button secondary">Register</button>
              </SignUpButton>
            </SignedOut>

            <SignedIn>
              <Link className="button" href="/dashboard">
                Open dashboard
              </Link>
            </SignedIn>
          </div>
        </div>
      </section>
    </main>
  );
}
