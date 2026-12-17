import { bricolage, figtree } from "@/lib/fonts";
import "./dashboard.css";
import AppHeader from "@/component/home/AppHeader";

// Shown at once while the dashboard's data loads on the server, so the click never feels stuck.
// Same frame and header as the real page, so only the content area changes when it arrives.
export default function DashboardLoading() {
  return (
    <div className={`mqd ${bricolage.variable} ${figtree.variable}`} aria-busy="true">
      <AppHeader active="dashboard" />
      <main className="page">
        <div className="disc" aria-hidden="true"></div>
        <div className="wrap" role="status" aria-label="Loading your dashboard">
          <div className="head">
            <div>
              <div className="skl" style={{ width: "min(420px,70vw)", height: 48 }} />
              <div className="skl" style={{ width: "min(320px,55vw)", height: 18, marginTop: 14 }} />
            </div>
          </div>
          <div className="skl-grid">
            <div className="skl" style={{ height: 120 }} />
            <div className="skl" style={{ height: 120 }} />
            <div className="skl" style={{ height: 120 }} />
            <div className="skl" style={{ height: 120 }} />
          </div>
          <div className="skl" style={{ height: 320, marginTop: 24, borderRadius: 32 }} />
        </div>
      </main>
    </div>
  );
}
