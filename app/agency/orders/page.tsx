"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Order {
  bookingRef: string;
  clientName: string;
  clientEmail: string;
  itemName: string;
  amount: number;
  status: string;
  isSigned: boolean;
}

export default function OrdersManagementPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "signed" | "pending"
  >("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(
        "/api/bookings",
        {
          cache: "no-store",
        }
      );

      const json = await res.json();

      if (res.ok && json.success) {
        setOrders(
          Array.isArray(json.data)
            ? json.data
            : []
        );
      }
    } catch (error) {
      console.error(
        "FETCH ORDERS ERROR:",
        error
      );
    }
  };

  const filteredOrders = orders.filter(
    (order) => {
      const keyword = search
        .toLowerCase()
        .trim();

      const matchSearch =
        !keyword ||
        order.bookingRef
          .toLowerCase()
          .includes(keyword) ||
        order.clientName
          .toLowerCase()
          .includes(keyword);

      const matchStatus =
        filter === "all" ||
        (filter === "signed" &&
          order.isSigned) ||
        (filter === "pending" &&
          !order.isSigned);

      return matchSearch && matchStatus;
    }
  );

  const formatMoney = (amount: number) => {
    return `฿ ${Number(
      amount || 0
    ).toLocaleString()}`;
  };

  const handleSign = async (
    bookingRef: string
  ) => {
    try {
      const res = await fetch(
        "/api/bookings",
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            bookingRef,
            signature: "Agency Approved",
          }),
        }
      );

      if (!res.ok) {
        throw new Error(
          "ไม่สามารถรับรองคำสั่งจองได้"
        );
      }

      await fetchOrders();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "เกิดข้อผิดพลาด"
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2B2621]/10 pb-6">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#B18F52] font-bold">
              Agency Management
            </p>

            <h1 className="text-3xl font-serif font-bold mt-2">
              Booking Orders
            </h1>

            <p className="text-xs text-[#81776D] mt-2">
              จัดการคำสั่งจองและการรับรอง
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push("/agency")
            }
            className="px-5 py-2.5 rounded-full bg-white border border-[#2B2621]/10 text-xs font-semibold"
          >
            ← Agency Console
          </button>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#2B2621]/10">
          <div className="flex gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="ค้นหารหัส หรือ ชื่อลูกค้า..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2 text-xs w-full sm:w-72 outline-none focus:border-[#B18F52]"
            />

            <select
              value={filter}
              onChange={(e) =>
                setFilter(
                  e.target.value as
                    | "all"
                    | "signed"
                    | "pending"
                )
              }
              className="bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2 text-xs outline-none"
            >
              <option value="all">
                สถานะทั้งหมด
              </option>
              <option value="signed">
                ลงนามแล้ว
              </option>
              <option value="pending">
                รอดำเนินการ
              </option>
            </select>
          </div>

          <span className="text-xs text-[#81776D]">
            {filteredOrders.length} รายการ
          </span>
        </div>

        {/* Table */}
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[#2B2621]/10 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[#81776D] uppercase tracking-wider border-b border-[#2B2621]/10">
              <tr>
                <th className="py-3 px-4">
                  Ref
                </th>

                <th className="py-3 px-4">
                  ลูกค้า
                </th>

                <th className="py-3 px-4">
                  บริการ
                </th>

                <th className="py-3 px-4 text-right">
                  ยอดรวม
                </th>

                <th className="py-3 px-4 text-center">
                  สถานะ
                </th>

                <th className="py-3 px-4 text-right">
                  การจัดการ
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#2B2621]/10">
              {filteredOrders.length ===
              0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-[#81776D]"
                  >
                    ไม่พบข้อมูลคำสั่งจอง
                  </td>
                </tr>
              ) : (
                filteredOrders.map(
                  (order) => (
                    <tr
                      key={order.bookingRef}
                      className="hover:bg-[#FAF8F5]"
                    >
                      <td className="py-4 px-4 font-mono font-bold text-[#B18F52]">
                        {order.bookingRef}
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-semibold">
                          {order.clientName}
                        </p>

                        <p className="text-[10px] text-[#81776D]">
                          {
                            order.clientEmail
                          }
                        </p>
                      </td>

                      <td className="py-4 px-4 text-[#5E554D]">
                        {order.itemName}
                      </td>

                      <td className="py-4 px-4 text-right font-bold">
                        {formatMoney(
                          order.amount
                        )}
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                            order.isSigned
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-[#F4EBDD] text-[#8D6D38]"
                          }`}
                        >
                          {order.isSigned
                            ? "Signed"
                            : "Pending"}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-right">
                        {!order.isSigned && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSign(
                                order.bookingRef
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#2B2621] text-white text-xs font-semibold hover:bg-[#403830]"
                          >
                            รับรอง
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}