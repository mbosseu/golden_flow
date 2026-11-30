"use client";

import dynamic from "next/dynamic";

const Login = dynamic(() => import("@/components/app/Login").then((m) => m.Login), {
  ssr: false,
  loading: () => <div className="min-h-[100svh] bg-cream" />,
});

export default function LoginPage() {
  return <Login />;
}
