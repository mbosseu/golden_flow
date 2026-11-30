"use client";

import dynamic from "next/dynamic";

const Page = dynamic(
  async () => {
    const [{ PaymentReturn }, { RequireSession }] = await Promise.all([
      import("@/components/app/PaymentReturn"),
      import("@/components/app/RequireSession"),
    ]);
    return function ReturnWithSession() {
      return (
        <RequireSession>
          <PaymentReturn />
        </RequireSession>
      );
    };
  },
  { ssr: false, loading: () => <div className="min-h-[100svh] bg-cream" /> },
);

export default function PaymentReturnPage() {
  return <Page />;
}
