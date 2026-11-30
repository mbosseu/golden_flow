"use client";

import dynamic from "next/dynamic";

const Dashboard = dynamic(() => import("@/components/app/Dashboard").then((m) => m.Dashboard), {
  ssr: false,
  loading: () => <div className="min-h-[100svh] bg-cream" />,
});

export default function DashboardPage() {
  return <Dashboard />;
}
