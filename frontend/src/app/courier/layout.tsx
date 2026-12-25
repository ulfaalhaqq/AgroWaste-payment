import CourierDashboardShell from "@/components/courier/CourierDashboardShell";
import Link from "next/link";
import { ReactNode } from "react";

export default function CourierLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CourierDashboardShell>{children}</CourierDashboardShell>

      {/* Tombol Maps Mengambang — Muncul di Semua Halaman Kurir */}
      <Link
        href="/courier/shipments"
        title="Buka Peta & Daftar Pengiriman"
        aria-label="Buka Peta & Daftar Pengiriman"
        className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-courier-primary hover:bg-green-800 text-white shadow-lg shadow-courier-primary/30 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
      >
        <svg
          className="w-5 h-5 sm:w-6 sm:h-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      </Link>
    </>
  );
}