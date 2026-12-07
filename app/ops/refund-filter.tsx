"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function RefundFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("refundable") === "1";

  function toggle() {
    router.push(active ? "/ops" : "/ops?refundable=1");
  }

  return (
    <button
      type="button"
      id="toggle-refundable-view"
      onClick={toggle}
      className="rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100"
    >
      {active ? "Show all transactions" : "Show refundable only"}
    </button>
  );
}
