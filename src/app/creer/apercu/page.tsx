"use client";

import dynamic from "next/dynamic";

const Preview = dynamic(() => import("@/components/wizard/Preview").then((m) => m.Preview), {
  ssr: false,
  loading: () => <div className="min-h-[100svh] bg-ink" />,
});

export default function PreviewPage() {
  return <Preview />;
}
