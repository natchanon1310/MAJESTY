"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface AirportItem {
  code: string;
  name: string;
}

interface Flight {
  id?: number | string;
  airline: string;
  airlineCode?: string;
  flightNo: string;
  origin: string;
  dest: string;
  deptTime: string;
  arrTime?: string;
  duration?: string;
  classType: string;
  customPrice: number;
  baggage?: string;
  aircraft?: string;
  travelDate?: string;
}

type TourCategory = "luxury" | "train" | "culture";

interface Tour {
  id: string;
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

interface Order {
  id?: number | string;
  bookingRef: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  itemName: string;
  amount: number;
  status: string;
  isSigned: boolean;
  date?: string;
}

interface Seat {
  id: string;
  surcharge: number;
}

const AIRLINE_NAMES: { [key: string]: string } = {
  // Domestic & Thai Carriers
  TG: "Thai Airways",
  WE: "Thai Smile",
  PG: "Bangkok Airways",
  FD: "Thai AirAsia",
  XJ: "Thai AirAsia X",
  DD: "Nok Air",
  SL: "Thai Lion Air",
  VZ: "Thai Vietjet Air",

  // East Asia
  JL: "Japan Airlines",
  NH: "All Nippon Airways (ANA)",
  MM: "Peach Aviation",
  ZG: "ZIPAIR",
  KE: "Korean Air",
  OZ: "Asiana Airlines",
  "7C": "Jeju Air",
  TW: "T'way Air",
  LJ: "Jin Air",
  CX: "Cathay Pacific",
  UO: "Hong Kong Express",
  HX: "Hong Kong Airlines",
  BR: "EVA Air",
  CI: "China Airlines",
  JX: "STARLUX Airlines",
  CA: "Air China",
  CZ: "China Southern Airlines",
  MU: "China Eastern Airlines",
  MF: "XiamenAir",
  FM: "Shanghai Airlines",
  ZH: "Shenzhen Airlines",
  HU: "Hainan Airlines",
  "3U": "Sichuan Airlines",
  "9C": "Spring Airlines",
  HO: "Juneyao Airlines",

  // Southeast Asia
  SQ: "Singapore Airlines",
  TR: "Scoot",
  MH: "Malaysia Airlines",
  AK: "AirAsia (Malaysia)",
  D7: "AirAsia X",
  OD: "Batik Air Malaysia",
  VN: "Vietnam Airlines",
  VJ: "Vietjet Air",
  GA: "Garuda Indonesia",
  QG: "Citilink",
  PR: "Philippine Airlines",
  "5J": "Cebu Pacific",
  UB: "Myanmar National Airlines",
  "8M": "Myanmar Airways International",
  K6: "Cambodia Angkor Air",
  QV: "Lao Airlines",

  // South Asia
  AI: "Air India",
  UK: "Vistara",
  "6E": "IndiGo",
  UL: "SriLankan Airlines",
  BG: "Biman Bangladesh Airlines",

  // Middle East
  EK: "Emirates",
  QR: "Qatar Airways",
  EY: "Etihad Airways",
  GF: "Gulf Air",
  WY: "Oman Air",
  SV: "Saudia",
  KU: "Kuwait Airways",
  FZ: "flydubai",
  G9: "Air Arabia",

  // Europe
  LH: "Lufthansa",
  LX: "Swiss International Air Lines",
  OS: "Austrian Airlines",
  AF: "Air France",
  KL: "KLM Royal Dutch Airlines",
  BA: "British Airways",
  AY: "Finnair",
  TK: "Turkish Airlines",
  SU: "Aeroflot",

  // Oceania
  QF: "Qantas",
  JQ: "Jetstar Airways",

  // North America
  AC: "Air Canada",
  UA: "United Airlines",
  DL: "Delta Air Lines",
};

const AIRLINE_OPTIONS = Object.entries(
  AIRLINE_NAMES
).map(([code, name]) => ({
  code,
  name,
}));

const POPULAR_AIRPORTS: AirportItem[] = [
  { code: "BKK", name: "Bangkok" },
  { code: "DMK", name: "Don Mueang" },
  { code: "CNX", name: "Chiang Mai" },
  { code: "HKT", name: "Phuket" },
  { code: "SIN", name: "Singapore" },
  { code: "NRT", name: "Tokyo Narita" },
  { code: "HND", name: "Tokyo Haneda" },
  { code: "ICN", name: "Seoul Incheon" },
  { code: "KIX", name: "Osaka" },
  { code: "HKG", name: "Hong Kong" },
  { code: "TPE", name: "Taipei" },
  { code: "LHR", name: "London Heathrow" },
  { code: "CDG", name: "Paris Charles de Gaulle" },
];

const seatData: Seat[] = [
  { id: "10A", surcharge: 2500 },
  { id: "10B", surcharge: 2500 },
  { id: "10C", surcharge: 2500 },
  { id: "10D", surcharge: 2500 },
  { id: "10E", surcharge: 2500 },
  { id: "10F", surcharge: 2500 },
  { id: "11A", surcharge: 1200 },
  { id: "11B", surcharge: 1200 },
  { id: "11C", surcharge: 1200 },
  { id: "11D", surcharge: 1200 },
  { id: "11E", surcharge: 1200 },
  { id: "11F", surcharge: 1200 },
  { id: "12A", surcharge: 0 },
  { id: "12B", surcharge: 0 },
  { id: "12C", surcharge: 0 },
  { id: "12D", surcharge: 0 },
  { id: "12E", surcharge: 0 },
  { id: "12F", surcharge: 0 },
];

export default function MajestyPortal() {
  // =========================
  // GENERAL
  // =========================

  const [role, setRole] = useState<"client" | "admin">("client");

  const [clientTab, setClientTab] = useState<"home" | "status">("home");

  const [adminTab, setAdminTab] = useState<"orders" | "tours">("orders");

  const [currency, setCurrency] =
    useState<"THB" | "USD" | "JPY">("THB");

  const currencyRates = {
    THB: 1,
    USD: 0.028,
    JPY: 4.2,
  };

  // =========================
  // FLIGHT SEARCH
  // =========================

 const [origin, setOrigin] = useState<string>("BKK");

const [dest, setDest] = useState<string>("NRT");

const [airline, setAirline] = useState<string>("");

const [showOriginSuggestions, setShowOriginSuggestions] =
  useState<boolean>(false);

const [showDestSuggestions, setShowDestSuggestions] =
  useState<boolean>(false);

const [showAirlineSuggestions, setShowAirlineSuggestions] =
  useState<boolean>(false);



  const getTodayThailand = () => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
    }).format(new Date());
  };

  const [flightDate, setFlightDate] =
    useState<string>(getTodayThailand());

  const [cabin, setCabin] =
    useState<string>("economy");

  const [airports, setAirports] =
    useState<AirportItem[]>(POPULAR_AIRPORTS);

  const [isAirportLoading, setIsAirportLoading] =
    useState<boolean>(true);

  const [flights, setFlights] =
    useState<Flight[]>([]);

  const [isFlightLoading, setIsFlightLoading] =
    useState<boolean>(false);

  const [flightError, setFlightError] =
    useState<string | null>(null);

  const [isFlightProduct, setIsFlightProduct] =
    useState<boolean>(true);

  // =========================
  // SEAT
  // =========================

  const [selectedSeat, setSelectedSeat] =
    useState<Seat>({
      id: "12A",
      surcharge: 0,
    });

  const [seatModalOpen, setSeatModalOpen] =
    useState<boolean>(false);

  // =========================
  // TOURS
  // =========================

  const [tourCategory, setTourCategory] =
    useState<"all" | TourCategory>("all");

  const [tours, setTours] =
    useState<Tour[]>([]);

  const [isTourLoading, setIsTourLoading] =
    useState<boolean>(false);

  const [newTour, setNewTour] = useState<{
  title: string;
  price: string;
  route: string;
  desc: string;
  imageUrl: string;
  category: TourCategory;
}>({
  title: "",
  price: "",
  route: "",
  desc: "",
  imageUrl: "",
  category: "luxury",
});

  const [activeItineraryTour, setActiveItineraryTour] =
    useState<Tour | null>(null);

  // =========================
  // ORDERS
  // =========================

  const [orders, setOrders] =
    useState<Order[]>([]);

  const [isOrderLoading, setIsOrderLoading] =
    useState<boolean>(false);

  const [trackedBooking, setTrackedBooking] =
    useState<Order | null>(null);

  const [trackRefInput, setTrackRefInput] =
    useState<string>("");

  const [adminSearch, setAdminSearch] =
    useState<string>("");

  const [adminStatusFilter, setAdminStatusFilter] =
    useState<"all" | "signed" | "pending">("all");

  const [orderModalOpen, setOrderModalOpen] =
    useState<boolean>(false);

  // =========================
  // PRODUCT
  // =========================

  const [selectedProduct, setSelectedProduct] =
    useState<{
      title: string;
      price: number;
      detail?: string;
    }>({
      title: "",
      price: 0,
    });

  const [customerForm, setCustomerForm] =
    useState({
      name: "",
      phone: "",
      email: "",
      notes: "",
      paxCount: 1,
    });

  // =========================
  // INVOICE
  // =========================

  const [invoiceModalOpen, setInvoiceModalOpen] =
    useState<boolean>(false);

  const [activeInvoice, setActiveInvoice] =
    useState<Order | null>(null);

  const [isTaxInvoice, setIsTaxInvoice] =
    useState<boolean>(false);

  // =========================
  // SIGNATURE
  // =========================

  const [signModalOpen, setSignModalOpen] =
    useState<boolean>(false);

  const [activeSignRef, setActiveSignRef] =
    useState<string>("");

  const [signatureName, setSignatureName] =
    useState<string>("");

  // =========================
  // REFS
  // =========================

  const flightSectionRef =
    useRef<HTMLElement | null>(null);

  const tourSectionRef =
    useRef<HTMLElement | null>(null);

  // =========================
  // FETCH AIRPORTS
  // =========================

  useEffect(() => {
    let isMounted = true;

    async function loadAirports() {
      try {
        setIsAirportLoading(true);

        const res = await fetch(
          "https://api.travelpayouts.com/data/en/cities.json"
        );

        if (!res.ok) {
          throw new Error("Fetch airports failed");
        }

        const data = await res.json();

        const formatted: AirportItem[] = Array.isArray(data)
          ? data
              .filter(
                (city: any) =>
                  city?.code && city?.name
              )
              .map(
                (city: any): AirportItem => ({
                  code: String(city.code),
                  name: String(city.name),
                })
              )
              .sort(
                (a: AirportItem, b: AirportItem) =>
                  a.name.localeCompare(b.name)
              )
          : [];

        if (
          isMounted &&
          formatted.length > 0
        ) {
          setAirports(formatted);
        }
      } catch (err) {
        console.warn(
          "ไม่สามารถดึง cities.json จาก Travelpayouts ได้ กำลังใช้รายชื่อสำรอง:",
          err
        );
      } finally {
        if (isMounted) {
          setIsAirportLoading(false);
        }
      }
    }

    loadAirports();

    return () => {
      isMounted = false;
    };
  }, []);

  // =========================
  // FETCH FLIGHTS
  // =========================

 const fetchFlights = async () => {
  setIsFlightLoading(true);
  setFlightError(null);

  try {
    const params = new URLSearchParams({
      origin,
      dest,
      date: flightDate,
      cabin,
      airline,
    });

    const res = await fetch(
      `/api/flights?${params.toString()}`,
      {
        cache: "no-store",
      }
    );

    const json = await res.json();

    if (res.ok && json.success) {
      setFlights(
        Array.isArray(json.data)
          ? (json.data as Flight[])
          : []
      );
    } else {
      setFlights([]);

      setFlightError(
        json.error ||
          "ไม่สามารถเชื่อมต่อข้อมูลเที่ยวบินได้"
      );
    }
  } catch (err: unknown) {
    setFlights([]);

    setFlightError(
      err instanceof Error
        ? err.message
        : "เกิดข้อผิดพลาดในการโหลดข้อมูล"
    );
  } finally {
    setIsFlightLoading(false);
  }
};

  // =========================
// FETCH TOURS
// =========================

const fetchTours = async () => {
  setIsTourLoading(true);

  try {
    const res = await fetch("/api/tours", {
      cache: "no-store",
    });

    const json = await res.json();

    console.log("TOURS FROM DATABASE:", json);

    if (res.ok && Array.isArray(json.data)) {
      setTours(json.data);
    } else {
      setTours([]);
    }
  } catch (error) {
    console.error("FETCH TOURS ERROR:", error);
    setTours([]);
  } finally {
    setIsTourLoading(false);
  }
};

  // =========================
  // FETCH ORDERS
  // =========================

  const fetchOrders = async () => {
    setIsOrderLoading(true);

    try {
      const res = await fetch("/api/bookings");

      if (res.ok) {
        const json = await res.json();

        setOrders(
          Array.isArray(json.data)
            ? (json.data as Order[])
            : []
        );
      } else {
        setOrders([]);
      }
    } catch {
      setOrders([]);
    } finally {
      setIsOrderLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    fetchTours();
    fetchOrders();
  }, []);

 
  // =========================
  // FLIGHT SEARCH WHEN FILTER CHANGES
  // =========================

 useEffect(() => {
  fetchFlights();
}, [origin, dest, flightDate, cabin, airline]);

  // =========================
  // MONEY
  // =========================

  const formatMoney = (amountThb: number) => {
    const rate = currencyRates[currency];

    const converted = amountThb * rate;

    if (currency === "USD") {
      return `$ ${converted.toLocaleString(
        undefined,
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }
      )}`;
    }

    if (currency === "JPY") {
      return `¥ ${Math.round(
        converted
      ).toLocaleString()}`;
    }

    return `฿ ${converted.toLocaleString()}`;
  };

  // =========================
  // FILTER TOURS
  // =========================

  const displayedTours: Tour[] =
  tourCategory === "all"
    ? tours
    : tours.filter(
        (tour: Tour) =>
          tour.category === tourCategory
      );

  // =========================
  // FILTER ORDERS
  // =========================

  const filteredOrders: Order[] =
    orders.filter((order: Order) => {
      const search =
        adminSearch.trim().toLowerCase();

      const bookingRef =
        order.bookingRef?.toLowerCase() || "";

      const clientName =
        order.clientName?.toLowerCase() || "";

      const matchesSearch =
        bookingRef.includes(search) ||
        clientName.includes(search);

      const matchesStatus =
        adminStatusFilter === "all" ||
        (
          adminStatusFilter === "signed"
            ? order.isSigned
            : !order.isSigned
        );

      return (
        matchesSearch &&
        matchesStatus
      );
    });

  // =========================
  // CARD TILT
  // =========================

  const handleMouseMove = (
    e: React.MouseEvent<HTMLElement>
  ) => {
    const card =
      e.currentTarget.querySelector(
        ".tilt-card"
      ) as HTMLElement | null;

    if (!card) return;

    const rect =
      e.currentTarget.getBoundingClientRect();

    const x =
      e.clientX - rect.left;

    const y =
      e.clientY - rect.top;

    const rotateX =
      ((y - rect.height / 2) /
        (rect.height / 2)) *
      -5;

    const rotateY =
      ((x - rect.width / 2) /
        (rect.width / 2)) *
      5;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
  };

  const handleMouseLeave = (
    e: React.MouseEvent<HTMLElement>
  ) => {
    const card =
      e.currentTarget.querySelector(
        ".tilt-card"
      ) as HTMLElement | null;

    if (card) {
      card.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
  };

  // =========================
  // BOOKING
  // =========================

  const handleBookingSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (
      !customerForm.name.trim() ||
      !customerForm.email.trim()
    ) {
      return alert(
        "กรุณาระบุชื่อและอีเมล"
      );
    }

    const seatSurcharge =
      isFlightProduct
        ? selectedSeat.surcharge
        : 0;

    const total =
      (selectedProduct.price +
        seatSurcharge) *
      customerForm.paxCount;

    const generatedRef =
      `MJ-${new Date().getFullYear()}-${String(
        Date.now()
      ).slice(-6)}`;

    const newOrder: Order = {
      bookingRef: generatedRef,

      clientName:
        customerForm.name.trim(),

      clientEmail:
        customerForm.email.trim(),

      clientPhone:
        customerForm.phone.trim(),

      itemName: isFlightProduct
        ? `${selectedProduct.title} (Seat: ${selectedSeat.id})`
        : selectedProduct.title,

      amount: total,

      status: "pending",

      isSigned: false,

      date: new Date()
        .toISOString()
        .split("T")[0],
    };

    try {
      const res = await fetch(
        "/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(
            newOrder
          ),
        }
      );

      if (res.ok) {
        await fetchOrders();
      } else {
        setOrders((prev) => [
          newOrder,
          ...prev,
        ]);
      }
    } catch {
      setOrders((prev) => [
        newOrder,
        ...prev,
      ]);
    }

    setOrderModalOpen(false);
    setSeatModalOpen(false);

    setTrackRefInput(
      generatedRef
    );

    setTrackedBooking(
      newOrder
    );

    setClientTab("status");

    alert(
      `🎉 ยืนยันการจองเรียบร้อย! รหัสจองของคุณคือ: ${generatedRef}`
    );
  };

  // =========================
  // TRACK BOOKING
  // =========================

  const handleTrackBooking =
    async () => {
      const trimmed =
        trackRefInput
          .trim()
          .toUpperCase();

      if (!trimmed) {
        return alert(
          "กรุณาระบุรหัสการจอง"
        );
      }

      try {
        const res = await fetch(
          `/api/bookings?ref=${encodeURIComponent(
            trimmed
          )}`
        );

        if (res.ok) {
          const json =
            await res.json();

          if (
            json.success &&
            json.data
          ) {
            setTrackedBooking(
              json.data as Order
            );

            return;
          }
        }
      } catch {
        // fallback ด้านล่าง
      }

      const found =
        orders.find(
          (order) =>
            order.bookingRef ===
            trimmed
        );

      if (found) {
        setTrackedBooking(
          found
        );
      } else {
        alert(
          "ไม่พบรหัสการจองนี้ในระบบ"
        );

        setTrackedBooking(null);
      }
    };

  // =========================
  // SIGNATURE
  // =========================

  const handleConfirmSignature =
    async () => {
      if (
        !signatureName.trim()
      ) {
        return alert(
          "กรุณาระบุชื่อผู้ลงนาม"
        );
      }

      try {
        await fetch(
          "/api/bookings",
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              bookingRef:
                activeSignRef,
              signature:
                signatureName.trim(),
            }),
          }
        );
      } catch {
        // อัปเดต local state ต่อ
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.bookingRef ===
          activeSignRef
            ? {
                ...order,
                isSigned: true,
                status: "signed",
              }
            : order
        )
      );

      if (
        trackedBooking &&
        trackedBooking.bookingRef ===
          activeSignRef
      ) {
        setTrackedBooking({
          ...trackedBooking,
          isSigned: true,
          status: "signed",
        });
      }

      setSignModalOpen(false);
      setSignatureName("");

      alert(
        "ลงนามรับรองเอกสารดิจิทัลสำเร็จ!"
      );
    };

  // =========================
  // ADD TOUR
  // =========================

 const handleAddTour = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  if (
    !newTour.title.trim() ||
    !newTour.price.trim()
  ) {
    return alert("กรุณาระบุชื่อและราคาแพ็กเกจ");
  }

  const payload = {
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

    category: newTour.category,

    highlightTag: "Special Expedition",

    itinerary: [],
  };

  try {
    const res = await fetch("/api/tours", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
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

    alert("บันทึกแพ็กเกจทัวร์ใหม่สำเร็จ");
  } catch (error) {
    console.error("ADD TOUR ERROR:", error);

    alert(
      error instanceof Error
        ? error.message
        : "ไม่สามารถบันทึกแพ็กเกจทัวร์ได้"
    );
  }
};

  // =========================
  // EXPORT CSV
  // =========================

  const exportOrdersCSV =
    () => {
      const headers =
        "Ref,Customer,Item,Amount (THB),Status,Signed\n";

      const rows =
        orders
          .map(
            (order) =>
              `"${order.bookingRef}","${order.clientName}","${order.itemName}",${order.amount},"${order.status}",${order.isSigned}`
          )
          .join("\n");

      const blob =
        new Blob(
          [headers + rows],
          {
            type:
              "text/csv;charset=utf-8;",
          }
        );

      const url =
        URL.createObjectURL(
          blob
        );

      const link =
        document.createElement(
          "a"
        );

      link.href = url;

      link.setAttribute(
        "download",
        `Majesty_Orders_${Date.now()}.csv`
      );

      document.body.appendChild(
        link
      );

      link.click();

      document.body.removeChild(
        link
      );

      URL.revokeObjectURL(
        url
      );
    };

  // =====================================================
  // JSX ส่วนเดิมของคุณให้วางต่อจากตรงนี้
  // =====================================================

 


  return(
    <div className="majesty-page min-h-screen font-sans antialiased">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#2B2621]/10 bg-[#FAF8F5]/90 backdrop-blur-xl px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
           <div className="w-10 h-10 flex items-center justify-center">
  <Image
    src="/images/S__17580066 - Edited - Edited.png"
    alt="Majesty Logo"
    width={60}
    height={60}
    className="w-full h-full object-contain"
    priority
  />
</div>

            <div>
              <span className="text-xl font-serif font-bold tracking-[0.18em] text-[#2B2621]">
                MAJESTY
              </span>

              <span className="text-[9px] tracking-[0.28em] block text-[#81776D] uppercase">
                Travel & Concierge
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Currency */}
            <div className="flex items-center bg-white border border-[#2B2621]/10 rounded-full p-1 shadow-sm text-xs">
              {(["THB", "USD", "JPY"] as const).map(
                (curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() =>
                      setCurrency(curr)
                    }
                    className={`px-2.5 py-1.5 rounded-full transition-all font-medium ${
                      currency === curr
                        ? "bg-[#2B2621] text-white"
                        : "text-[#81776D] hover:text-[#2B2621]"
                    }`}
                  >
                    {curr}
                  </button>
                )
              )}
            </div>

          
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* CLIENT */}
        {role === "client" && (
          <div className="space-y-12">
            {/* TABS */}
            <div className="flex border-b border-[#2B2621]/10 gap-8">
              <button
                type="button"
                onClick={() =>
                  setClientTab("home")
                }
                className={`pb-3 text-sm font-medium transition-all relative ${
                  clientTab === "home"
                    ? "text-[#2B2621]"
                    : "text-[#81776D] hover:text-[#2B2621]"
                }`}
              >
                บริการเที่ยวบิน & แพ็กเกจทัวร์

                {clientTab === "home" && (
                  <motion.div
                    layoutId="underline"
                    className="absolute left-0 bottom-0 right-0 h-[2px] bg-[#B18F52]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setClientTab("status")
                }
                className={`pb-3 text-sm font-medium transition-all relative ${
                  clientTab === "status"
                    ? "text-[#2B2621]"
                    : "text-[#81776D] hover:text-[#2B2621]"
                }`}
              >
                ตรวจสอบสถานะ & ลงนามเอกสาร

                {clientTab === "status" && (
                  <motion.div
                    layoutId="underline"
                    className="absolute left-0 bottom-0 right-0 h-[2px] bg-[#B18F52]"
                  />
                )}
              </button>
            </div>

            {clientTab === "home" ? (
              <>
                {/* HERO */}
             
<motion.section
  initial={{ opacity: 0, y: 24 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, ease: "easeOut" }}
  className="relative overflow-hidden rounded-[32px] border border-[#2B2621]/10 p-8 sm:p-12 min-h-[520px]"
>
  {/* Background Image */}
  <motion.div
    initial={{ scale: 1.08 }}
    animate={{ scale: 1 }}
    transition={{
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
    }}
    className="absolute inset-0 bg-cover bg-center"
    style={{
      backgroundImage:
        "url('/images/Gemini_Generated_Image_24ib6f24ib6f24ib.jpeg')",
    }}
  />

  {/* Background Overlay */}
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 1.2, delay: 0.2 }}
    className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/90 via-[#FAF8F5]/15 to-[#FAF8F5]/10"
  />

  {/* Soft Gold Glow */}
  <motion.div
    initial={{ opacity: 0, scale: 0.7 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{
      duration: 1.5,
      delay: 0.4,
      ease: "easeOut",
    }}
    className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#B18F52]/10 blur-3xl"
  />

  <motion.div
    animate={{
      y: [0, -12, 0],
      opacity: [0.25, 0.45, 0.25],
    }}
    transition={{
      duration: 5,
      repeat: Infinity,
      ease: "easeInOut",
    }}
    className="absolute right-20 bottom-[-120px] w-80 h-80 rounded-full bg-white/30 blur-3xl"
  />

  {/* Content */}
  <div className="relative z-10 max-w-2xl space-y-5">

    {/* Badge */}
    <motion.span
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.7,
        delay: 0.45,
        ease: "easeOut",
      }}
      className="inline-flex px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8D6D38] bg-white/70 rounded-full border border-[#B18F52]/20 backdrop-blur-sm"
    >
      Bespoke Journey
    </motion.span>

    {/* Heading */}
    <motion.h1
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="text-3xl sm:text-5xl font-serif font-bold text-[#2B2621] leading-[1.08]"
    >
      นิยามใหม่แห่งการเดินทางระดับ{" "}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.8,
          delay: 0.9,
        }}
        className="text-[#B18F52]"
      >
        First-Class
      </motion.span>
    </motion.h1>

    {/* Description */}
    <motion.p
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 0.8,
        ease: "easeOut",
      }}
      className="text-[#81776D] text-sm sm:text-base leading-relaxed max-w-xl"
    >
      สัมผัสประสบการณ์เที่ยวบินระดับหรู
      พร้อมโปรแกรมทัวร์ส่วนตัว
      เชื่อมต่อข้อมูลโดยตรงกับระบบ
      Majesty Concierge
    </motion.p>

    {/* Buttons */}
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        delay: 1,
        ease: "easeOut",
      }}
      className="pt-2 flex flex-wrap gap-3"
    >
      <motion.button
        type="button"
        onClick={() =>
          flightSectionRef.current?.scrollIntoView({
            behavior: "smooth",
          })
        }
        whileHover={{
          scale: 1.04,
          y: -2,
        }}
        whileTap={{
          scale: 0.97,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20,
        }}
        className="px-6 py-3 rounded-full bg-[#3A2A1F] !text-white font-semibold text-sm hover:bg-[#2B1E16] transition-all shadow-[0_10px_25px_rgba(43,38,33,0.22)]"
      >
        ค้นหาเที่ยวบิน
      </motion.button>

      <motion.button
        type="button"
        onClick={() =>
          tourSectionRef.current?.scrollIntoView({
            behavior: "smooth",
          })
        }
        whileHover={{
          scale: 1.04,
          y: -2,
        }}
        whileTap={{
          scale: 0.97,
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 20,
        }}
        className="px-6 py-3 rounded-full border border-[#2B2621]/15 bg-white/80 text-[#2B2621] font-medium text-sm hover:bg-white transition-all backdrop-blur-sm"
      >
        แพ็กเกจทัวร์แนะนำ
      </motion.button>
    </motion.div>
  </div>
</motion.section>

                {/* FLIGHTS */}
                <section
                  ref={flightSectionRef}
                  className="space-y-6"
                >
                  <div className="border-l-2 border-[#B18F52] pl-4">
                    <h2 className="text-2xl font-serif font-bold text-[#2B2621]">
                      ตารางบินและสำรองที่นั่ง
                    </h2>

                    <p className="text-xs text-[#81776D] mt-1">
                      ค้นหารอบการบินแบบ Real-time
                      พร้อมอัตราค่าโดยสารพิเศษ
                    </p>
                  </div>

                  {/* SEARCH */}
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 p-5 rounded-2xl bg-white border border-[#2B2621]/10 shadow-[0_10px_40px_rgba(43,38,33,0.05)]">

  {/* ต้นทาง */}
  <div className="relative">
    <label className="text-xs text-[#81776D] font-medium block mb-1.5">
      ต้นทาง
    </label>

    <input
      type="text"
      value={origin}
      onChange={(e) => {
        setOrigin(e.target.value.toUpperCase());
        setShowOriginSuggestions(true);
      }}
      onFocus={() => setShowOriginSuggestions(true)}
      placeholder="เช่น BKK"
      autoComplete="off"
      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] transition-all"
    />

    {showOriginSuggestions && origin.length > 0 && (
      <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-[#2B2621]/10 rounded-xl shadow-[0_15px_35px_rgba(43,38,33,0.12)] overflow-hidden max-h-64 overflow-y-auto">
        {airports
          .filter((item) =>
            `${item.name} ${item.code}`
              .toLowerCase()
              .includes(origin.toLowerCase())
          )
          .slice(0, 6)
          .map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                setOrigin(item.code);
                setShowOriginSuggestions(false);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#FAF8F5] transition-colors border-b border-[#2B2621]/5 last:border-0"
            >
              <div className="text-sm font-semibold text-[#2B2621]">
                {item.code}
              </div>

              <div className="text-xs text-[#81776D]">
                {item.name}
              </div>
            </button>
          ))}

        {airports.filter((item) =>
          `${item.name} ${item.code}`
            .toLowerCase()
            .includes(origin.toLowerCase())
        ).length === 0 && (
          <div className="px-4 py-3 text-xs text-[#81776D]">
            ไม่พบสนามบิน
          </div>
        )}
      </div>
    )}
  </div>


  {/* ปลายทาง */}
  <div className="relative">
    <label className="text-xs text-[#81776D] font-medium block mb-1.5">
      ปลายทาง
    </label>

    <input
      type="text"
      value={dest}
      onChange={(e) => {
        setDest(e.target.value.toUpperCase());
        setShowDestSuggestions(true);
      }}
      onFocus={() => setShowDestSuggestions(true)}
      placeholder="เช่น NRT"
      autoComplete="off"
      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] transition-all"
    />

    {showDestSuggestions && dest.length > 0 && (
      <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-[#2B2621]/10 rounded-xl shadow-[0_15px_35px_rgba(43,38,33,0.12)] overflow-hidden max-h-64 overflow-y-auto">
        {airports
          .filter((item) =>
            `${item.name} ${item.code}`
              .toLowerCase()
              .includes(dest.toLowerCase())
          )
          .slice(0, 6)
          .map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                setDest(item.code);
                setShowDestSuggestions(false);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#FAF8F5] transition-colors border-b border-[#2B2621]/5 last:border-0"
            >
              <div className="text-sm font-semibold text-[#2B2621]">
                {item.code}
              </div>

              <div className="text-xs text-[#81776D]">
                {item.name}
              </div>
            </button>
          ))}

        {airports.filter((item) =>
          `${item.name} ${item.code}`
            .toLowerCase()
            .includes(dest.toLowerCase())
        ).length === 0 && (
          <div className="px-4 py-3 text-xs text-[#81776D]">
            ไม่พบสนามบิน
          </div>
        )}
      </div>
    )}
  </div>


  {/* วันเดินทาง */}
  <div>
    <label className="text-xs text-[#81776D] font-medium block mb-1.5">
      วันเดินทาง
    </label>

    <input
      type="date"
      value={flightDate}
      onChange={(e) => setFlightDate(e.target.value)}
      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] transition-all"
    />
  </div>


  {/* สายการบิน */}
  <div className="relative">
    <label className="text-xs text-[#81776D] font-medium block mb-1.5">
      สายการบิน
    </label>

    <input
      type="text"
      value={airline}
      onChange={(e) => {
        setAirline(e.target.value.toUpperCase());
        setShowAirlineSuggestions(true);
      }}
      onFocus={() => setShowAirlineSuggestions(true)}
      placeholder="เช่น TG / JL"
      autoComplete="off"
      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] transition-all"
    />

    {showAirlineSuggestions && (
      <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-[#2B2621]/10 rounded-xl shadow-[0_15px_35px_rgba(43,38,33,0.12)] overflow-hidden max-h-64 overflow-y-auto">

        {AIRLINE_OPTIONS
          .filter((item) => {
            const keyword = airline.trim().toLowerCase();

            if (!keyword) return true;

            return (
              item.code.toLowerCase().includes(keyword) ||
              item.name.toLowerCase().includes(keyword)
            );
          })
          .slice(0, 8)
          .map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                setAirline(item.code);
                setShowAirlineSuggestions(false);
              }}
              className="w-full text-left px-4 py-3 hover:bg-[#FAF8F5] transition-colors border-b border-[#2B2621]/5 last:border-0"
            >
              <div className="flex items-center justify-between gap-3">

                <div>
                  <div className="text-sm font-semibold text-[#2B2621]">
                    {item.name}
                  </div>

                  <div className="text-xs text-[#81776D] mt-0.5">
                    {item.code}
                  </div>
                </div>

                <span className="text-[10px] font-bold tracking-wider text-[#B18F52]">
                  {item.code}
                </span>

              </div>
            </button>
          ))}

        {AIRLINE_OPTIONS.filter((item) => {
          const keyword = airline.trim().toLowerCase();

          if (!keyword) return true;

          return (
            item.code.toLowerCase().includes(keyword) ||
            item.name.toLowerCase().includes(keyword)
          );
        }).length === 0 && (
          <div className="px-4 py-3 text-xs text-[#81776D]">
            ไม่พบสายการบิน
          </div>
        )}

      </div>
    )}
  </div>


  {/* ชั้นโดยสาร */}
  <div>
    <label className="text-xs text-[#81776D] font-medium block mb-1.5">
      ชั้นโดยสาร
    </label>

    <input
      type="text"
      value={cabin}
      onChange={(e) => setCabin(e.target.value)}
      placeholder="Economy / Business"
      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] transition-all"
    />
  </div>


  {/* ค้นหา */}
  <div className="flex items-end">
    <button
      type="button"
      onClick={fetchFlights}
      disabled={isFlightLoading}
      className="w-full py-2.5 rounded-xl bg-[#B18F52] hover:bg-[#9E7D45] text-white font-semibold text-sm transition-all shadow-[0_8px_20px_rgba(177,143,82,0.18)] disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isFlightLoading
        ? "กำลังค้นหา..."
        : "ค้นหาเที่ยวบิน"}
    </button>
  </div>

</div>

                  {/* FLIGHT LIST */}
                  <div className="space-y-4">
  {isFlightLoading ? (
    <div className="text-center py-12 border border-dashed border-[#2B2621]/15 rounded-2xl text-[#81776D] bg-white/50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-7 h-7 border-2 border-[#B18F52] border-t-transparent rounded-full animate-spin" />

        <p className="text-sm">
          กำลังค้นหาเที่ยวบิน...
        </p>

        <p className="text-xs text-[#81776D]">
          {origin} → {dest} · {flightDate}
        </p>
      </div>
    </div>
  ) : flightError ? (
    <div className="text-center py-12 border border-red-200 rounded-2xl text-red-600 bg-red-50">
      <p className="font-semibold">
        ไม่สามารถโหลดข้อมูลเที่ยวบินได้
      </p>

      <p className="text-xs mt-2 break-words">
        {flightError}
      </p>

      <button
        type="button"
        onClick={fetchFlights}
        className="mt-4 px-4 py-2 rounded-xl bg-[#2B2621] text-white text-sm font-medium hover:bg-[#403830] transition-all"
      >
        ลองค้นหาอีกครั้ง
      </button>
    </div>
  ) : flights.length === 0 ? (
    <div className="text-center py-12 border border-dashed border-[#2B2621]/15 rounded-2xl text-[#81776D] bg-white/50">
      <p className="font-medium">
        ไม่พบข้อมูลรอบบินสำหรับเงื่อนไขนี้
      </p>

      <p className="text-xs mt-2">
        {origin} → {dest} · {flightDate}
      </p>
    </div>
  ) : (
    flights.map((f, i) => (
      <motion.div
        key={`${f.flightNo || "flight"}-${i}`}
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.25,
          delay: i * 0.03,
        }}
        className="flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl bg-white border border-[#2B2621]/10 hover:border-[#B18F52]/40 hover:shadow-[0_15px_40px_rgba(43,38,33,0.07)] transition-all gap-6"
      >
        {/* AIRLINE */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-12 h-12 shrink-0 rounded-xl bg-[#2B2621] flex items-center justify-center font-bold text-[#E7D6B5] text-[10px] text-center px-1">
            {(f.airline || "AIR")
              .slice(0, 4)
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <h4 className="font-bold text-[#2B2621] text-base truncate">
              {f.airline || "Unknown Airline"}
            </h4>

            <p className="text-xs text-[#81776D]">
              {f.flightNo || "-"} •{" "}
              {f.aircraft ||
                f.classType?.toUpperCase() ||
                "ECONOMY"}
            </p>
          </div>
        </div>

        {/* ROUTE */}
        <div className="flex items-center gap-6 justify-center text-center">
          {/* DEPARTURE */}
          <div>
            <p className="text-xl font-bold text-[#2B2621]">
              {f.deptTime || "--:--"}
            </p>

            <p className="text-xs text-[#81776D]">
              {f.origin || origin}
            </p>
          </div>

          {/* FLIGHT LINE */}
          <div className="flex flex-col items-center">
            <span className="text-[10px] text-[#81776D]">
              {f.duration &&
              f.duration !== "-"
                ? f.duration
                : "ข้อมูลเที่ยวบิน"}
            </span>

            <div className="w-24 h-[1px] bg-[#2B2621]/20 my-2 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#B18F52]" />
            </div>

            <span className="text-[10px] text-emerald-700">
              สัมภาระ {f.baggage || "25 kg"}
            </span>
          </div>

          {/* ARRIVAL */}
          <div>
            <p className="text-xl font-bold text-[#2B2621]">
              {f.arrTime &&
              f.arrTime !== "-"
                ? f.arrTime
                : "--:--"}
            </p>

            <p className="text-xs text-[#81776D]">
              {f.dest || dest}
            </p>
          </div>
        </div>

        {/* PRICE + BOOK */}
        <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-[#2B2621]/10">
          <div className="text-right">
            <p className="text-xs text-[#81776D]">
              ราคาเริ่มต้น/ท่าน
            </p>

            <p className="text-xl font-bold text-[#B18F52]">
              {formatMoney(
                Number(f.customPrice || 0)
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsFlightProduct(true);

              setSelectedProduct({
                title: `${f.airline || "Flight"} (${f.flightNo || "-"}) ${f.origin || origin}-${f.dest || dest}`,
                price: Number(
                  f.customPrice || 0
                ),
                detail: `${f.deptTime || "--:--"} - ${f.arrTime || "--:--"}`,
              });

              setOrderModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-[#2B2621] hover:bg-[#403830] text-white font-semibold text-sm transition-all"
          >
            จองตั๋ว
          </button>
        </div>
      </motion.div>
    ))
  )}
</div>
                </section>

                {/* TOURS */}
               <section
  ref={tourSectionRef}
  className="space-y-6 pt-6"
>
  {/* HEADER */}
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-l-2 border-[#B18F52] pl-4">
    <div>
      <h2 className="text-2xl font-serif font-bold text-[#2B2621]">
        แพ็กเกจทัวร์คัดสรรพิเศษ
      </h2>

      <p className="text-xs text-[#81776D] mt-1">
        บริการระดับ VIP
        เอกสิทธิ์เฉพาะสมาชิก Majesty
      </p>
    </div>

    {/* CATEGORY FILTER */}
    <div className="flex flex-wrap gap-2">
      {(
        [
          "all",
          "luxury",
          "train",
          "culture",
        ] as const
      ).map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() =>
            setTourCategory(cat)
          }
          className={`px-4 py-1.5 rounded-full text-xs transition-all capitalize ${
            tourCategory === cat
              ? "bg-[#2B2621] text-white"
              : "bg-white border border-[#2B2621]/10 text-[#81776D] hover:text-[#2B2621]"
          }`}
        >
          {cat === "all"
            ? "ทั้งหมด"
            : cat}
        </button>
      ))}
    </div>
  </div>

  {/* ========================= */}
  {/* LOADING */}
  {/* ========================= */}

  {isTourLoading && (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-[330px] rounded-[28px] bg-white border border-[#2B2621]/10 animate-pulse"
        >
          <div className="p-6 space-y-5">
            <div className="h-5 w-24 rounded-full bg-[#F1E9DD]" />

            <div className="h-7 w-3/4 rounded bg-[#F1E9DD]" />

            <div className="h-4 w-1/2 rounded bg-[#F1E9DD]" />

            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-[#F1E9DD]" />
              <div className="h-3 w-5/6 rounded bg-[#F1E9DD]" />
              <div className="h-3 w-4/6 rounded bg-[#F1E9DD]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )}

  {/* ========================= */}
  {/* EMPTY */}
  {/* ========================= */}

  {!isTourLoading &&
    displayedTours.length === 0 && (
      <div className="rounded-[28px] border border-[#2B2621]/10 bg-white px-6 py-14 text-center">
        <div className="text-3xl mb-3">
          ✈️
        </div>

        <h3 className="text-lg font-serif font-bold text-[#2B2621]">
          ยังไม่มีแพ็กเกจทัวร์
        </h3>

        <p className="text-xs text-[#81776D] mt-2">
          กรุณาเพิ่มแพ็กเกจทัวร์จากระบบจัดการ
        </p>
      </div>
    )}

  {/* ========================= */}
  {/* TOUR CARDS */}
  {/* ========================= */}

 {!isTourLoading &&
  displayedTours.length > 0 && (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {displayedTours.map((t) => (
        <div
          key={t.id}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="perspective-container"
        >
          <div className="tilt-card h-full flex flex-col justify-between rounded-[28px] bg-white border border-[#2B2621]/10 overflow-hidden hover:border-[#B18F52]/40 shadow-[0_8px_30px_rgba(43,38,33,0.04)] hover:shadow-[0_20px_45px_rgba(43,38,33,0.08)] transition-transform duration-200">

            {/* IMAGE */}
            {t.imageUrl && (
              <div className="h-[190px] w-full overflow-hidden">
                <img
                  src={t.imageUrl}
                  alt={t.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* CONTENT */}
            <div className="flex-1 p-6 flex flex-col justify-between">

              <div className="space-y-3">

                {/* TAG */}
                <span className="inline-flex px-3 py-1 text-[9px] font-bold tracking-[0.16em] uppercase text-[#8D6D38] bg-[#F4EBDD] rounded-full">
                  {t.highlightTag || "EXCLUSIVE"}
                </span>

                {/* TITLE */}
                <h3 className="text-xl font-serif font-bold text-[#2B2621]">
                  {t.title}
                </h3>

                {/* ROUTE */}
                <p className="text-xs font-semibold text-[#B18F52]">
                  {t.route}
                </p>

                {/* DESCRIPTION */}
                <p className="text-xs text-[#81776D] leading-relaxed line-clamp-3">
                  {t.desc}
                </p>

                {/* CATEGORY */}
                {t.category && (
                  <p className="text-[10px] uppercase tracking-wider text-[#81776D]">
                    Category: {t.category}
                  </p>
                )}

              </div>

              {/* PRICE */}
              <div className="mt-6 pt-4 border-t border-[#2B2621]/10">
                <p className="text-[10px] text-[#81776D] uppercase tracking-wider">
                  Starting from
                </p>

                <p className="text-xl font-serif font-bold text-[#2B2621]">
                  ฿{Number(t.price).toLocaleString()}
                </p>
              </div>

            </div>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
              </>
            ) : (
              /* STATUS */
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-serif font-bold text-[#2B2621]">
                    ตรวจสอบสถานะ & ลงนามเอกสาร
                  </h2>

                  <p className="text-xs text-[#81776D]">
                    ตรวจสอบความถูกต้องของรายการจอง
                    และลงนามดิจิทัล (E-Signature)
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="รหัสจอง เช่น MJ-2026-001"
                    value={trackRefInput}
                    onChange={(e) =>
                      setTrackRefInput(
                        e.target.value
                      )
                    }
                    className="flex-1 bg-white border border-[#2B2621]/10 rounded-xl px-4 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52] uppercase shadow-sm"
                  />

                  <button
                    type="button"
                    onClick={handleTrackBooking}
                    className="px-6 py-2.5 rounded-xl bg-[#2B2621] hover:bg-[#403830] text-white font-semibold text-sm transition-all"
                  >
                    ตรวจสอบ
                  </button>
                </div>

                {trackedBooking && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.95,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    className="p-6 rounded-2xl bg-white border border-[#2B2621]/10 shadow-[0_10px_35px_rgba(43,38,33,0.06)] space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-[#2B2621]/10 pb-4">
                      <div>
                        <span className="text-xs text-[#81776D]">
                          รหัสจอง
                        </span>

                        <h3 className="text-lg font-bold text-[#B18F52]">
                          {
                            trackedBooking.bookingRef
                          }
                        </h3>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          trackedBooking.isSigned
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-[#F4EBDD] text-[#8D6D38] border border-[#B18F52]/20"
                        }`}
                      >
                        {trackedBooking.isSigned
                          ? "เอกสารลงนามเรียบร้อย"
                          : "รอการลงนามรับรอง"}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-[#81776D]">
                          ชื่อผู้จอง:
                        </span>

                        <span className="text-[#2B2621] font-medium text-right">
                          {
                            trackedBooking.clientName
                          }
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-[#81776D]">
                          รายการ:
                        </span>

                        <span className="text-[#2B2621] font-medium text-right">
                          {
                            trackedBooking.itemName
                          }
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-[#81776D]">
                          ยอดรวมสุทธิ:
                        </span>

                        <span className="text-[#B18F52] font-bold">
                          {formatMoney(
                            trackedBooking.amount
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveInvoice(
                            trackedBooking
                          );
                          setIsTaxInvoice(false);
                          setInvoiceModalOpen(true);
                        }}
                        className="flex-1 py-2.5 rounded-xl border border-[#2B2621]/10 bg-[#FAF8F5] text-[#2B2621] font-semibold text-xs hover:bg-[#F1E9DD] transition-all"
                      >
                        ดูใบแจ้งหนี้ / ใบกำกับภาษี
                      </button>

                      {!trackedBooking.isSigned ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSignRef(
                              trackedBooking.bookingRef
                            );
                            setSignModalOpen(true);
                          }}
                          className="flex-1 py-2.5 rounded-xl bg-[#B18F52] hover:bg-[#9E7D45] text-white font-semibold text-xs transition-all"
                        >
                          ลงนามรับรองเอกสาร
                        </button>
                      ) : (
                        <div className="flex-1 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold text-xs text-center flex items-center justify-center">
                          ✓ ลงนามเรียบร้อย
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        )}

       
      </main>

      {/* BOOKING MODAL */}
      <AnimatePresence>
        {orderModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2621]/40 backdrop-blur-md">
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
                y: 10,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
                y: 10,
              }}
              className="w-full max-w-lg bg-white border border-[#2B2621]/10 rounded-[28px] p-6 shadow-[0_30px_80px_rgba(43,38,33,0.18)] space-y-5"
            >
              <div className="flex justify-between items-start border-b border-[#2B2621]/10 pb-4">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-[#B18F52]">
                    Reservation
                  </span>

                  <h3 className="font-serif font-bold text-lg text-[#2B2621] mt-1">
                    ยืนยันการสำรองบริการ
                  </h3>

                  <p className="text-xs text-[#81776D] mt-1">
                    {selectedProduct.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setOrderModalOpen(false)
                  }
                  className="text-[#81776D] hover:text-[#2B2621] text-lg"
                >
                  ✕
                </button>
              </div>

              {isFlightProduct && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F5] border border-[#2B2621]/10 text-xs">
                  <div>
                    <span className="text-[#81776D]">
                      ที่นั่งที่เลือก:{" "}
                    </span>

                    <span className="font-bold text-[#2B2621]">
                      {selectedSeat.id}
                    </span>

                    {selectedSeat.surcharge >
                      0 && (
                      <span className="text-[#B18F52] ml-1">
                        (+
                        {formatMoney(
                          selectedSeat.surcharge
                        )}
                        )
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSeatModalOpen(true)
                    }
                    className="text-[#B18F52] hover:underline font-semibold"
                  >
                    เปลี่ยนที่นั่ง
                  </button>
                </div>
              )}

              <form
                onSubmit={handleBookingSubmit}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block text-[#81776D] mb-1">
                    ชื่อ - นามสกุล ผู้เดินทาง
                  </label>

                  <input
                    type="text"
                    required
                    value={customerForm.name}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        name: e.target.value,
                      })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-[#2B2621] focus:outline-none focus:border-[#B18F52]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#81776D] mb-1">
                      เบอร์โทรศัพท์
                    </label>

                    <input
                      type="tel"
                      required
                      value={customerForm.phone}
                      onChange={(e) =>
                        setCustomerForm({
                          ...customerForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-[#2B2621] focus:outline-none focus:border-[#B18F52]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#81776D] mb-1">
                      อีเมล
                    </label>

                    <input
                      type="email"
                      required
                      value={customerForm.email}
                      onChange={(e) =>
                        setCustomerForm({
                          ...customerForm,
                          email: e.target.value,
                        })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-[#2B2621] focus:outline-none focus:border-[#B18F52]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#81776D] mb-1">
                    จำนวนผู้เดินทาง
                  </label>

                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={customerForm.paxCount}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        paxCount:
                          Number(
                            e.target.value
                          ) || 1,
                      })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-[#2B2621] focus:outline-none focus:border-[#B18F52]"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#2B2621] text-white flex justify-between items-center">
                  <span className="text-white/70 font-medium">
                    ยอดรวมสุทธิ
                  </span>

                  <span className="text-xl font-bold text-[#D6BD8A]">
                    {formatMoney(
                      (selectedProduct.price +
                        (isFlightProduct
                          ? selectedSeat.surcharge
                          : 0)) *
                        customerForm.paxCount
                    )}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#B18F52] hover:bg-[#9E7D45] text-white font-semibold transition-all"
                >
                  ยืนยันคำสั่งจอง
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SEAT MODAL */}
      <AnimatePresence>
        {seatModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2B2621]/40 backdrop-blur-md">
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
              }}
              className="w-full max-w-md bg-white border border-[#2B2621]/10 rounded-[28px] p-6 shadow-[0_30px_80px_rgba(43,38,33,0.18)] space-y-4"
            >
              <div className="flex justify-between items-center border-b border-[#2B2621]/10 pb-3">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-[#B18F52]">
                    Seat Selection
                  </span>

                  <h3 className="font-serif font-bold text-[#2B2621] mt-1">
                    เลือกที่นั่งโดยสาร
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSeatModalOpen(false)
                  }
                  className="text-[#81776D] hover:text-[#2B2621]"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2 pt-2">
                {seatData.map((seat) => (
                  <button
                    key={seat.id}
                    type="button"
                    onClick={() => {
                      setSelectedSeat({
                        id: seat.id,
                        surcharge:
                          seat.surcharge,
                      });

                      setSeatModalOpen(false);
                    }}
                    className={`p-2 rounded-xl text-center border transition-all ${
                      selectedSeat.id ===
                      seat.id
                        ? "bg-[#2B2621] border-[#2B2621] text-white scale-105"
                        : "bg-[#FAF8F5] border-[#2B2621]/10 text-[#5E554D] hover:border-[#B18F52] hover:bg-[#F4EBDD]"
                    }`}
                  >
                    <p className="text-xs font-bold">
                      {seat.id}
                    </p>

                    <p className="text-[8px] opacity-70 mt-1">
                      {seat.surcharge === 0
                        ? "Free"
                        : `+${seat.surcharge.toLocaleString()}`}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ITINERARY MODAL */}
      <AnimatePresence>
        {activeItineraryTour && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2621]/40 backdrop-blur-md">
            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: 20,
              }}
              className="w-full max-w-xl bg-white border border-[#2B2621]/10 rounded-[28px] p-6 space-y-4 max-h-[85vh] overflow-y-auto shadow-[0_30px_80px_rgba(43,38,33,0.18)]"
            >
              <div className="flex justify-between items-start border-b border-[#2B2621]/10 pb-3">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-[#B18F52]">
                    Itinerary
                  </span>

                  <h3 className="font-serif font-bold text-lg text-[#2B2621] mt-1">
                    {activeItineraryTour.title}
                  </h3>

                  <p className="text-xs text-[#81776D] mt-1">
                    {activeItineraryTour.route}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveItineraryTour(
                      null
                    )
                  }
                  className="text-[#81776D] hover:text-[#2B2621]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 pt-2">
                {activeItineraryTour.itinerary?.map(
                  (item) => (
                    <div
                      key={item.day}
                      className="flex gap-4 items-start border-l-2 border-[#B18F52]/40 pl-4 py-1"
                    >
                      <span className="text-xs font-bold text-[#B18F52] whitespace-nowrap">
                        Day {item.day}
                      </span>

                      <div>
                        <h4 className="text-sm font-bold text-[#2B2621]">
                          {item.title}
                        </h4>

                        <p className="text-xs text-[#81776D] mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INVOICE MODAL */}
      <AnimatePresence>
        {invoiceModalOpen &&
          activeInvoice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2621]/40 backdrop-blur-md">
              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.95,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                }}
                className="w-full max-w-md bg-white border border-[#2B2621]/10 rounded-[28px] p-6 space-y-4 shadow-[0_30px_80px_rgba(43,38,33,0.18)]"
              >
                <div className="flex justify-between items-center border-b border-[#2B2621]/10 pb-3">
                  <div>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-[#B18F52]">
                      Document
                    </span>

                    <h3 className="font-serif font-bold text-[#2B2621] mt-1">
                      {isTaxInvoice
                        ? "ใบกำกับภาษี"
                        : "ใบแจ้งหนี้"}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setInvoiceModalOpen(
                        false
                      )
                    }
                    className="text-[#81776D] hover:text-[#2B2621]"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-[#81776D]">
                    <span>
                      เลขที่เอกสาร:
                    </span>

                    <span className="font-mono text-[#2B2621]">
                      {
                        activeInvoice.bookingRef
                      }
                    </span>
                  </div>

                  <div className="flex justify-between text-[#81776D]">
                    <span>ลูกค้า:</span>

                    <span className="text-[#2B2621]">
                      {
                        activeInvoice.clientName
                      }
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-[#81776D]">
                    <span>รายการ:</span>

                    <span className="text-[#2B2621] text-right">
                      {
                        activeInvoice.itemName
                      }
                    </span>
                  </div>

                  <div className="border-t border-[#2B2621]/10 pt-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#81776D]">
                        ราคาฐาน:
                      </span>

                      <span className="text-[#2B2621]">
                        {formatMoney(
                          activeInvoice.amount
                        )}
                      </span>
                    </div>

                    {isTaxInvoice && (
                      <div className="flex justify-between text-[#8D6D38]">
                        <span>
                          VAT (7%):
                        </span>

                        <span>
                          {formatMoney(
                            activeInvoice.amount *
                              0.07
                          )}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between font-bold text-sm text-[#2B2621] pt-2 border-t border-[#2B2621]/10">
                      <span>
                        ยอดรวมชำระ:
                      </span>

                      <span className="text-[#B18F52]">
                        {formatMoney(
                          isTaxInvoice
                            ? activeInvoice.amount *
                                1.07
                            : activeInvoice.amount
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setIsTaxInvoice(
                        !isTaxInvoice
                      )
                    }
                    className="flex-1 py-2 rounded-xl border border-[#2B2621]/10 bg-[#FAF8F5] text-[#5E554D] text-xs hover:bg-[#F1E9DD]"
                  >
                    {isTaxInvoice
                      ? "ใบแจ้งหนี้ทั่วไป"
                      : "ใบกำกับภาษีเต็มรูป"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      window.print()
                    }
                    className="px-4 py-2 rounded-xl bg-[#2B2621] text-white font-semibold text-xs hover:bg-[#403830]"
                  >
                    พิมพ์
                  </button>
                </div>
              </motion.div>
            </div>
          )}
      </AnimatePresence>

      {/* SIGNATURE MODAL */}
      <AnimatePresence>
        {signModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2621]/40 backdrop-blur-md">
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.95,
              }}
              className="w-full max-w-sm bg-white border border-[#2B2621]/10 rounded-[28px] p-6 space-y-4 shadow-[0_30px_80px_rgba(43,38,33,0.18)]"
            >
              <div className="flex justify-between items-center border-b border-[#2B2621]/10 pb-2">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-[#B18F52]">
                    E-Signature
                  </span>

                  <h3 className="font-serif font-bold text-[#2B2621] mt-1">
                    ลงนามดิจิทัล
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSignModalOpen(false)
                  }
                  className="text-[#81776D] hover:text-[#2B2621]"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-[#81776D] leading-relaxed">
                การลงนามนี้มีผลผูกพันยืนยัน
                เงื่อนไขการเดินทางสำหรับรหัส{" "}
                <span className="text-[#B18F52] font-bold font-mono">
                  {activeSignRef}
                </span>
              </p>

              <div>
                <label className="block text-xs text-[#81776D] mb-1">
                  พิมพ์ชื่อ-นามสกุล
                  เพื่อลงนามรับรอง
                </label>

                <input
                  type="text"
                  placeholder="เช่น สมชาย วงศ์สวัสดิ์"
                  value={signatureName}
                  onChange={(e) =>
                    setSignatureName(
                      e.target.value
                    )
                  }
                  className="w-full bg-[#FAF8F5] border border-[#2B2621]/10 rounded-xl px-3 py-2.5 text-sm text-[#2B2621] focus:outline-none focus:border-[#B18F52]"
                />
              </div>

              <div className="h-20 border border-dashed border-[#2B2621]/15 rounded-xl flex items-center justify-center bg-[#FAF8F5]">
                <span className="font-serif italic text-[#B18F52] text-xl tracking-wide">
                  {signatureName ||
                    "Signature Preview"}
                </span>
              </div>

              <button
                type="button"
                onClick={
                  handleConfirmSignature
                }
                className="w-full py-2.5 rounded-xl bg-[#2B2621] hover:bg-[#403830] text-white font-semibold text-xs transition-all"
              >
                ยืนยันการลงนาม
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-[#2B2621]/10 py-6 px-6 text-xs text-[#81776D] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>
            Connected: MySQL Database & Flight Gateway
          </span>
        </div>

        <span>
          © 2026 Majesty Luxury Travel &
          Concierge. All rights reserved.
        </span>
      </footer>
    </div>
  );

  }


