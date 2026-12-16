"use client";

import Link from "next/link";
import { useState } from "react";
import { Arrow, Chevron } from "./icons";

function planHint(minutes: number) {
  if (minutes <= 15) return "Fits the Free plan.";
  if (minutes <= 30) return "Needs Starter or Pro for sessions over 15 minutes.";
  return "Needs Pro for sessions over 30 minutes.";
}

export default function StartCard() {
  // 15 minutes is the longest Free session, so a new user is not stopped by a plan limit right after signing up
  const [minutes, setMinutes] = useState(15);
  const [level, setLevel] = useState<"easy" | "medium" | "hard">("medium");

  return (
    <section className="start" id="start">
      <div className="wrap">
        <div className="start-card">
          <p className="eyebrow">Set up your first question</p>
          <h2>What do you want to practice today?</h2>
          <div className="picker">
            <div className="field">
              <label htmlFor="topic">Topic</label>
              <div className="sel">
                <select id="topic" defaultValue="DSA">
                  <option>DSA</option>
                </select>
                <Chevron />
              </div>
            </div>
            <div className="field">
              <label htmlFor="level">Level</label>
              <div className="sel">
                <select id="level" value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <Chevron />
              </div>
            </div>
            <div className="field">
              <label htmlFor="dur">Length</label>
              <div className="sel">
                <select id="dur" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                </select>
                <Chevron />
              </div>
            </div>
          </div>
          <p className="note" id="note" aria-live="polite">{planHint(minutes)}</p>
          <Link href={`/start-interview?level=${level}&duration=${minutes}`} className="btn" data-track="cta_click" data-track-where="startcard" data-track-level={level} data-track-minutes={minutes}>
            Start session <Arrow />
          </Link>
          <p className="free-note">You will create a free account first. Free plan: 2 interviews a month, no card needed.</p>
        </div>
      </div>
    </section>
  );
}
