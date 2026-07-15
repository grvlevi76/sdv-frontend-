import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="shell">
      <div className="container row" style={{ justifyContent: "center" }}>
        <SignUp />
      </div>
    </main>
  );
}
