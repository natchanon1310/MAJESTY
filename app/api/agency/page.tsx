"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Order {
  bookingRef: string;
  clientName: string;
  clientEmail: string;
  itemName: string;
  amount: number;
  status: string;
  isSigned: boolean;
}

export default function AgencyPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/bookings", {
        cache: "no-store",
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setOrders(Array.isArray(json.data) ? json.data : []);
      }
    } catch (error) {
      console.error("FETCH ORDERS ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount: number) => {
    return `฿ ${Number(amount || 0).toLocaleString()}`;
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#2B2621]">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2B2621]/10 pb-6">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#B18F52] font-bold">
              Majesty Travel
            </p>

            <h1 className="text-3xl font-serif font-bold mt-2">
              Agency Management Console
            </h1>

            <p className="text-xs text-[#81776D] mt-2">
              จัดการคำสั่งจองและคลังแพ็กเกจทัวร์
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="px-5 py-2.5 rounded-full bg-white border border-[#2B2621]/10 text-xs font-semibold hover:bg-[#F1E9DD] transition-all"
          >
            กลับหน้าหลัก
          </button>
        </div>

        {/* Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* Orders */}
          <button
            type="button"
            onClick={() => router.push("/agency/orders")}
            className="text-left p-7 rounded-[28px] bg-white border border-[#2B2621]/10 shadow-[0_15px_45px_rgba(43,38,33,0.05)] hover:border-[#B18F52]/40 hover:shadow-[0_20px_50px_rgba(43,38,33,0.08)] transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F4EBDD] flex items-center justify-center text-xl">
              📋
            </div>

            <h2 className="text-xl font-serif font-bold mt-5">
              คำสั่งจอง
            </h2>

            <p className="text-xs text-[#81776D] mt-2">
              ตรวจสอบคำสั่งจอง คอนเฟิร์มยอด
              และจัดการเอกสาร
            </p>

            <div className="mt-6 text-2xl font-bold text-[#B18F52]">
              {loading ? "—" : orders.length}
            </div>

            <p className="text-[10px] text-[#81776D] mt-1">
              รายการคำสั่งจองทั้งหมด
            </p>
          </button>

          {/* Tours */}
          <button
            type="button"
            onClick={() => router.push("/agency/tours")}
            className="text-left p-7 rounded-[28px] bg-white border border-[#2B2621]/10 shadow-[0_15px_45px_rgba(43,38,33,0.05)] hover:border-[#B18F52]/40 hover:shadow-[0_20px_50px_rgba(43,38,33,0.08)] transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F4EBDD] flex items-center justify-center text-xl">
              ✈️
            </div>

            <h2 className="text-xl font-serif font-bold mt-5">
              แพ็กเกจทัวร์
            </h2>

            <p className="text-xs text-[#81776D] mt-2">
              เพิ่ม แก้ไข และจัดการแพ็กเกจทัวร์
              ที่แสดงบนเว็บไซต์
            </p>

            <div className="mt-6 text-sm font-semibold text-[#B18F52]">
              จัดการแพ็กเกจ →
            </div>
          </button>
        </div>
      </div>
    </main>
  );
}