// components/RegisterUser.tsx

"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export default function RegisterUser() {
  const { isSignedIn, user } = useUser();
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (!isSignedIn || !user || registered) return;

    const register = async () => {
      try {
        // The server reads who you are from your session, so nothing needs to be sent
        const res = await fetch("/api/register", { method: "POST" });

        if (res.ok) {
          setRegistered(true);
          console.log("✅ User registered");
        } else {
          console.warn("⚠️ Registration failed");
        }
      } catch (err) {
        console.error("Error registering user:", err);
      }
    };

    register();
  }, [isSignedIn, user, registered]);

  return null; // This is a background component
}
