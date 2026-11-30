"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  async () => {
    const [{ Preview }, { RequireSession }] = await Promise.all([
      import("@/components/wizard/Preview"),
      import("@/components/app/RequireSession"),
    ]);
    return function PreviewWithSession() {
      return (
        <RequireSession>
          <Preview />
        </RequireSession>
      );
    };
  },
  { ssr: false, loading: () => <div className="min-h-[100svh] bg-ink" /> },
);

export default function PreviewPage() {
  return <Page />;
}
