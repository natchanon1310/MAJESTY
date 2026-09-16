"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type TourCategory = "luxury" | "train" | "culture";

interface Tour {
  id: number | string;
  title: string;
  route: string;
  desc: string;
  price: number;
  imageUrl?: string | null;
  category?: TourCategory | null;
  highlightTag?: string | null;
  itinerary?: {
    day: number;
    title: string;
    detail: string;
  }[];
  createdAt?: string;
}

export default function ToursManagementPage() {
  const router = useRouter();

  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  const [newTour, setNewTour] = useState({
    title: "",
    price: "",
    route: "",
    desc: "",
    imageUrl: "",
    category: "luxury" as TourCategory,
  });

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const res = await fetch("/api/tours", {
        cache: "no-store",
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setTours(
          Array.isArray(json.data)
            ? json.data
            : []
        );
      }
    } catch (error) {
      console.error("FETCH TOURS ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTour = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (
      !newTour.title.trim() ||
      !newTour.price.trim()
    ) {
      return alert(
        "กรุณาระบุชื่อและราคาแพ็กเกจ"
      );
    }

    try {
      const res = await fetch("/api/tours", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTour.title.trim(),
          price: Number(newTour.price),
          route:
            newTour.route.trim() ||
            "Curated Travel Program",
          desc:
            newTour.desc.trim() ||
            "Exclusive package by Majesty Travel & Tour",
          imageUrl:
            newTour.imageUrl.trim() || null,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.error ||
            json.message ||
            "ไม่สามารถเพิ่มแพ็กเกจทัวร์ได้"
        );
      }

      await fetchTours();

      setNewTour({
        title: "",
        price: "",
        route: "",
        desc: "",
        imageUrl: "",
        category: "luxury",
      });

      alert("บันทึกแพ็กเกจทัวร์สำเร็จ");
    } catch (error) {
      console.error("ADD TOUR ERROR:", error);

      alert(
        error instanceof Error
          ? error.message
          : "ไม่สามารถบันทึกแพ็กเกจทัวร์ได้"
      );
    }
  };

  const handleDeleteTour = async (
    id: number | string
  ) => {
    if (!confirm("ต้องการลบแพ็กเกจนี้หรือไม่?")) {
      return;
    }

    try {
      const res = await fetch(
        `/api/tours?id=${id}`,
        {
          method: "DELETE",
        }
      );

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.error ||
            "ไม่สามารถลบแพ็กเกจได้"
        );
      }

      await fetchTours();
    } catch (error) {
      console.error(
        "DELETE TOUR ERROR:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "ไม่สามารถลบแพ็กเกจได้"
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

            <h1 className="text-3xl font-serif font-bold text-[#2B2621] mt-2">
              Tour Management
            </h1>

            <p className="text-xs text-[#81776D] mt-2">
              จัดการแพ็กเกจทัวร์และรูปภาพ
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

        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 mt-8">

          {/* Add Form */}
          <div className="p-6 rounded-[28px] bg-white border border-[#2B2621]/10 shadow-[0_15px_45px_rgba(43,38,33,0.06)] h-fit">

            <h2 className="text-lg font-serif font-bold text-[#2B2621]">
              เพิ่มแพ็กเกจทัวร์ใหม่
            </h2>

            <form
              onSubmit={handleAddTour}
              className="space-y-4 text-xs mt-5"
            >
              {/* Title */}
              <div>
                <label className="block text-[#81776D] mb-1">
                  ชื่อแพ็กเกจ
                </label>

                <input
                  type="text"
                  required
                  value={newTour.title}
                  onChange={(e) =>
                    setNewTour({
                      ...newTour,
                      title: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                />
              </div>

              {/* Price + Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#81776D] mb-1">
                    ราคา (THB)
                  </label>

                  <input
                    type="number"
                    min="0"
                    required
                    value={newTour.price}
                    onChange={(e) =>
                      setNewTour({
                        ...newTour,
                        price: e.target.value,
                      })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                  />
                </div>

                <div>
                  <label className="block text-[#81776D] mb-1">
                    หมวดหมู่
                  </label>

                  <select
                    value={newTour.category}
                    onChange={(e) =>
                      setNewTour({
                        ...newTour,
                        category:
                          e.target.value as TourCategory,
                      })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                  >
                    <option value="luxury">
                      Luxury
                    </option>

                    <option value="train">
                      Train Experience
                    </option>

                    <option value="culture">
                      Culture
                    </option>
                  </select>
                </div>
              </div>

              {/* Route */}
              <div>
                <label className="block text-[#81776D] mb-1">
                  เส้นทาง
                </label>

                <input
                  type="text"
                  value={newTour.route}
                  onChange={(e) =>
                    setNewTour({
                      ...newTour,
                      route: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-[#81776D] mb-1">
                  Image URL
                </label>

                <input
                  type="url"
                  value={newTour.imageUrl}
                  onChange={(e) =>
                    setNewTour({
                      ...newTour,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="https://example.com/tour.jpg"
                  className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[#81776D] mb-1">
                  รายละเอียดทริป
                </label>

                <textarea
                  rows={4}
                  value={newTour.desc}
                  onChange={(e) =>
                    setNewTour({
                      ...newTour,
                      desc: e.target.value,
                    })
                  }
                  className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 outline-none focus:border-[#B18F52]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#2B2621] hover:bg-[#403830] text-white font-semibold transition-all"
              >
                บันทึกข้อมูลทัวร์
              </button>
            </form>
          </div>

          {/* Tour List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif font-bold">
                แพ็กเกจทัวร์ทั้งหมด
              </h2>

              <span className="text-xs text-[#81776D]">
                {tours.length} รายการ
              </span>
            </div>

            {loading ? (
              <div className="p-10 text-center bg-white rounded-[28px]">
                กำลังโหลด...
              </div>
            ) : tours.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-[28px] border border-[#2B2621]/10">
                <p className="text-sm">
                  ยังไม่มีแพ็กเกจทัวร์
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {tours.map((tour) => (
                  <div
                    key={tour.id}
                    className="bg-white rounded-[24px] border border-[#2B2621]/10 overflow-hidden"
                  >
                    {/* Image */}
                    <div className="h-44 bg-[#F4EBDD] overflow-hidden">
                      {tour.imageUrl ? (
                        <img
                          src={tour.imageUrl}
                          alt={tour.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#81776D]">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <span className="inline-flex px-3 py-1 text-[9px] font-bold tracking-[0.16em] uppercase text-[#8D6D38] bg-[#F4EBDD] rounded-full">
                        {tour.highlightTag ||
                          "EXCLUSIVE"}
                      </span>

                      <h3 className="text-lg font-serif font-bold mt-3">
                        {tour.title}
                      </h3>

                      <p className="text-xs text-[#B18F52] font-semibold mt-1">
                        {tour.route}
                      </p>

                      <p className="text-xs text-[#81776D] mt-3 line-clamp-3">
                        {tour.desc}
                      </p>

                      <div className="flex items-center justify-between mt-5 pt-4 border-t border-[#2B2621]/10">
                        <span className="font-bold text-[#B18F52]">
                          ฿{" "}
                          {Number(
                            tour.price
                          ).toLocaleString()}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteTour(
                              tour.id
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100"
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}