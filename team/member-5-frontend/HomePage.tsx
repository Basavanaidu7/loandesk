"use client";

import { useEffect, useState } from "react";
import { AuthPanel } from "@/team/member-5-frontend/AuthPanel";
import { Dashboard } from "@/team/member-5-frontend/Dashboard";

type User = { userId?: string; id?: string; email: string };

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <main className="center-screen"><span className="loader" />Loading your loan desk…</main>;
  if (!user) return <AuthPanel onSuccess={setUser} />;
  return <Dashboard user={user} onSignOut={() => setUser(null)} />;
}
