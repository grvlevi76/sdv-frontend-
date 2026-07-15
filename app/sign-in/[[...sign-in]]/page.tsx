import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="shell">
      <div className="container row" style={{ justifyContent: "center" }}>
        <SignIn />
      </div>
    </main>
  );
}
