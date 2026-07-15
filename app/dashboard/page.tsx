import { UserButton } from "@clerk/nextjs";
import CrudPanel from "./user-crud-panel";

export default function DashboardPage() {
  return (
    <main className="shell">
      <section className="container grid">
        <header className="row space-between">
          <div>
            <p className="muted" style={{ margin: 0 }}>
              Protected dashboard
            </p>
            <h1 style={{ margin: "4px 0 0" }}>User CRUD tester</h1>
          </div>
          <UserButton afterSignOutUrl="/" />
        </header>

        <CrudPanel />
      </section>
    </main>
  );
}
