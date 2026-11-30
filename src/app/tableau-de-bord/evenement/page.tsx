"use client";

import dynamic from "next/dynamic";

const EventSpace = dynamic(() => import("@/components/app/EventSpace").then((m) => m.EventSpace), {
  ssr: false,
  loading: () => <div className="min-h-[100svh] bg-cream" />,
});

export default function EventPage() {
  return <EventSpace />;
}
