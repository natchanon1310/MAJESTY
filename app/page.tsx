"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

interface AirportItem {
  code: string;
  name: string;
  city?: string;
  country?: string;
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
  direction?: string;
  stops?: number;
  stopDetails?: string;
}

type TourCategory = "luxury" | "train" | "culture";
type PageView = "desk" | "flights" | "tours" | "about" | "contact";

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

interface DeskHotspot {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  direction: "right" | "left" | "top";
  action: () => void;
}

const AIRLINE_NAMES: { [key: string]: string } = {
  TG: "Thai Airways", WE: "Thai Smile", PG: "Bangkok Airways", FD: "Thai AirAsia", XJ: "Thai AirAsia X",
  DD: "Nok Air", SL: "Thai Lion Air", VZ: "Thai Vietjet Air", JL: "Japan Airlines", NH: "All Nippon Airways (ANA)",
  MM: "Peach Aviation", ZG: "ZIPAIR", KE: "Korean Air", OZ: "Asiana Airlines", "7C": "Jeju Air",
  TW: "T'way Air", LJ: "Jin Air", CX: "Cathay Pacific", UO: "Hong Kong Express", HX: "Hong Kong Airlines",
  BR: "EVA Air", CI: "China Airlines", JX: "STARLUX Airlines", CA: "Air China", CZ: "China Southern Airlines",
  MU: "China Eastern Airlines", MF: "XiamenAir", FM: "Shanghai Airlines", ZH: "Shenzhen Airlines", HU: "Hainan Airlines",
  "3U": "Sichuan Airlines", "9C": "Spring Airlines", HO: "Juneyao Airlines", SQ: "Singapore Airlines", TR: "Scoot",
  MH: "Malaysia Airlines", AK: "AirAsia (Malaysia)", D7: "AirAsia X", OD: "Batik Air Malaysia", VN: "Vietnam Airlines",
  VJ: "Vietjet Air", GA: "Garuda Indonesia", QG: "Citilink", PR: "Philippine Airlines", "5J": "Cebu Pacific",
  UB: "Myanmar National Airlines", "8M": "Myanmar Airways International", K6: "Cambodia Angkor Air", QV: "Lao Airlines",
  AI: "Air India", UK: "Vistara", "6E": "IndiGo", UL: "SriLankan Airlines", BG: "Biman Bangladesh Airlines",
  EK: "Emirates", QR: "Qatar Airways", EY: "Etihad Airways", GF: "Gulf Air", WY: "Oman Air", SV: "Saudia",
  KU: "Kuwait Airways", FZ: "flydubai", G9: "Air Arabia", LH: "Lufthansa", LX: "Swiss International Air Lines",
  OS: "Austrian Airlines", AF: "Air France", KL: "KLM Royal Dutch Airlines", BA: "British Airways", AY: "Finnair",
  TK: "Turkish Airlines", SU: "Aeroflot", QF: "Qantas", JQ: "Jetstar Airways", AC: "Air Canada", UA: "United Airlines",
  DL: "Delta Air Lines",
};

const AIRLINE_OPTIONS = Object.entries(AIRLINE_NAMES).map(([code, name]) => ({
  code,
  name,
}));

const POPULAR_AIRPORTS: AirportItem[] = [
  { code: "BKK", name: "Suvarnabhumi Airport", city: "Bangkok", country: "Thailand" },
  { code: "DMK", name: "Don Mueang Airport", city: "Bangkok", country: "Thailand" },
  { code: "HKT", name: "Phuket International Airport", city: "Phuket", country: "Thailand" },
  { code: "CNX", name: "Chiang Mai International Airport", city: "Chiang Mai", country: "Thailand" },
  { code: "SIN", name: "Changi Airport", city: "Singapore", country: "Singapore" },
  { code: "NRT", name: "Narita International Airport", city: "Tokyo", country: "Japan" },
  { code: "HND", name: "Haneda Airport", city: "Tokyo", country: "Japan" },
  { code: "KIX", name: "Kansai International Airport", city: "Osaka", country: "Japan" },
  { code: "ICN", name: "Incheon International Airport", city: "Seoul", country: "South Korea" },
  { code: "HKG", name: "Hong Kong International Airport", city: "Hong Kong", country: "Hong Kong" },
  { code: "TPE", name: "Taoyuan International Airport", city: "Taipei", country: "Taiwan" },
  { code: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom" },
  { code: "CDG", name: "Charles de Gaulle Airport", city: "Paris", country: "France" },
  { code: "DXB", name: "Dubai International Airport", city: "Dubai", country: "United Arab Emirates" },
  { code: "DOH", name: "Hamad International Airport", city: "Doha", country: "Qatar" },
  { code: "JFK", name: "John F. Kennedy Airport", city: "New York", country: "United States" },
];

export default function MajestyPortal() {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // =========================================================
  // PAGE TRANSITION & INTERACTIVE DESK STATES
  // =========================================================
  const [currentPage, setCurrentPage] = useState<PageView>("desk");
  const [transitionOrigin, setTransitionOrigin] = useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });
  const [hasNavigatedOnce, setHasNavigatedOnce] = useState<boolean>(false);

  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [showAllHotspots, setShowAllHotspots] = useState<boolean>(false);

  const navigateToPage = (page: PageView, originX = 50, originY = 50) => {
    setTransitionOrigin({ x: originX, y: originY });
    setHasNavigatedOnce(true);
    setActiveHotspot(null);
    setCurrentPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const backToDesk = () => {
    setCurrentPage("desk");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  // Flight Search States
  const [tripType, setTripType] = useState<"oneway" | "roundtrip">("oneway");
  const [origin, setOrigin] = useState<string>("BKK");
  const [dest, setDest] = useState<string>("NRT");
  const [airline, setAirline] = useState<string>("");

  const [showOriginSuggestions, setShowOriginSuggestions] = useState<boolean>(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState<boolean>(false);

  const getTodayThailand = () => {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
  };

  const [flightDate, setFlightDate] = useState<string>(getTodayThailand());
  const [returnDate, setReturnDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(d);
  });

  const [cabin, setCabin] = useState<string>("economy");
  const [airports, setAirports] = useState<AirportItem[]>(POPULAR_AIRPORTS);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isFlightLoading, setIsFlightLoading] = useState<boolean>(false);
  const [flightError, setFlightError] = useState<string | null>(null);

  const [selectedAirlineFlights, setSelectedAirlineFlights] = useState<
    Record<string, { outbound?: Flight; inbound?: Flight }>
  >({});

  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (originRef.current && !originRef.current.contains(event.target as Node)) {
        setShowOriginSuggestions(false);
      }
      if (destRef.current && !destRef.current.contains(event.target as Node)) {
        setShowDestSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Tours & Orders States
  const [tourCategory, setTourCategory] = useState<"all" | TourCategory>("all");
  const [tours, setTours] = useState<Tour[]>([]);
  const [isTourLoading, setIsTourLoading] = useState<boolean>(false);

  const [, setOrders] = useState<Order[]>([]);
  const [trackedBooking, setTrackedBooking] = useState<Order | null>(null);
  const [trackRefInput, setTrackRefInput] = useState<string>("");

  // Booking / Invoice / Signature Modals
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    title: string;
    price: number;
    detail?: string;
  }>({ title: "", price: 0 });
  const [customerForm, setCustomerForm] = useState({
    name: "",
    phone: "",
    email: "",
    notes: "",
    paxCount: 1,
  });

  const [invoiceModalOpen, setInvoiceModalOpen] = useState<boolean>(false);
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);
  const [isTaxInvoice, setIsTaxInvoice] = useState<boolean>(false);
  const [signModalOpen, setSignModalOpen] = useState<boolean>(false);
  const [activeSignRef, setActiveSignRef] = useState<string>("");
  const [signatureName, setSignatureName] = useState<string>("");

  // 3D Globe Route Experience
  type RouteExperiencePhase = "idle" | "arc" | "focus" | "card";
  const [routeExperiencePhase, setRouteExperiencePhase] = useState<RouteExperiencePhase>("idle");
  const [routeArcVisible, setRouteArcVisible] = useState(false);
  const [routeExperienceDestination, setRouteExperienceDestination] = useState<string>(dest);
  const routeTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const globeRef = useRef<any>(null);

  const clearRouteExperienceTimers = () => {
    routeTimersRef.current.forEach((timer) => clearTimeout(timer));
    routeTimersRef.current = [];
  };

  const closeRouteExperience = () => {
    clearRouteExperienceTimers();
    setRouteExperiencePhase("idle");
  };

  // กดปุ่ม Esc เพื่อปิด Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (signModalOpen) setSignModalOpen(false);
      else if (invoiceModalOpen) setInvoiceModalOpen(false);
      else if (orderModalOpen) setOrderModalOpen(false);
      else if (routeExperiencePhase !== "idle") closeRouteExperience();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signModalOpen, invoiceModalOpen, orderModalOpen, routeExperiencePhase]);

  const airportCoordinates: Record<string, { lat: number; lng: number; city: string }> = {
    BKK: { lat: 13.69, lng: 100.7501, city: "Bangkok" },
    DMK: { lat: 13.9126, lng: 100.6068, city: "Bangkok" },
    HKT: { lat: 8.1132, lng: 98.3169, city: "Phuket" },
    CNX: { lat: 18.7668, lng: 98.9626, city: "Chiang Mai" },
    SIN: { lat: 1.3644, lng: 103.9915, city: "Singapore" },
    NRT: { lat: 35.772, lng: 140.3929, city: "Tokyo" },
    HND: { lat: 35.5494, lng: 139.7798, city: "Tokyo" },
    KIX: { lat: 34.4347, lng: 135.244, city: "Osaka" },
    ICN: { lat: 37.4602, lng: 126.4407, city: "Seoul" },
    HKG: { lat: 22.308, lng: 113.9185, city: "Hong Kong" },
    TPE: { lat: 25.0797, lng: 121.2342, city: "Taipei" },
    LHR: { lat: 51.47, lng: -0.4543, city: "London" },
    CDG: { lat: 49.0097, lng: 2.5479, city: "Paris" },
    DXB: { lat: 25.2532, lng: 55.3657, city: "Dubai" },
    DOH: { lat: 25.2731, lng: 51.608, city: "Doha" },
    JFK: { lat: 40.6413, lng: -73.7781, city: "New York" },
  };

  const getRoutePoint = (code: string, fallback: { lat: number; lng: number; city: string }) =>
    airportCoordinates[code.toUpperCase()] || fallback;

  const startRouteExperience = (destination = dest) => {
    clearRouteExperienceTimers();
    setRouteArcVisible(false);
    setRouteExperienceDestination(destination.toUpperCase());
    setRouteExperiencePhase("arc");

    requestAnimationFrame(() => {
      const point = getRoutePoint(destination, {
        lat: 35.772,
        lng: 140.393,
        city: destination,
      });
      globeRef.current?.pointOfView({ lat: point.lat, lng: point.lng, altitude: 1.45 }, 1450);
    });

    routeTimersRef.current.push(
      setTimeout(() => setRouteArcVisible(true), 1450),
      setTimeout(() => setRouteExperiencePhase("focus"), 1500),
      setTimeout(() => setRouteExperiencePhase("card"), 2300)
    );
  };

  useEffect(() => {
    return () => clearRouteExperienceTimers();
  }, []);

  const routeOriginPoint = getRoutePoint(origin, { lat: 13.69, lng: 100.75, city: "Bangkok" });
  const routeDestinationPoint = getRoutePoint(routeExperienceDestination, {
    lat: 35.772,
    lng: 140.393,
    city: routeExperienceDestination,
  });

  const routeGlobePoints = [
    {
      ...routeOriginPoint,
      color: "#F4D79C",
      altitude: 0.025,
      radius: 0.42,
      label: `${routeOriginPoint.city} (${origin.toUpperCase()})`,
    },
    {
      ...routeDestinationPoint,
      color: "#FFF1C9",
      altitude: 0.04,
      radius: 0.5,
      label: `${routeDestinationPoint.city} (${routeExperienceDestination.toUpperCase()})`,
    },
  ];

  const routeArcData = [
    {
      startLat: routeOriginPoint.lat,
      startLng: routeOriginPoint.lng,
      endLat: routeDestinationPoint.lat,
      endLng: routeDestinationPoint.lng,
    },
  ];

  // =========================================================
  // HOTSPOTS MAPPED TO REAL OBJECTS ON THE DESK IMAGE
  // =========================================================
  const deskHotspots: DeskHotspot[] = [
    {
      id: "map",
      badge: "FLIGHT SEARCH",
      title: "ค้นหาเที่ยวบิน",
      subtitle: "จองเส้นทางบิน First-Class & Business",
      x: 24,
      y: 33,
      direction: "right",
      action: () => navigateToPage("flights", 24, 33),
    },
    {
      id: "polaroid",
      badge: "LUXURY",
      title: "แพ็กเกจทัวร์หรู",
      subtitle: "คัดสรรพิเศษระดับ VIP",
      x: 46,
      y: 15,
      direction: "right",
      action: () => {
        setTourCategory("luxury");
        navigateToPage("tours", 46, 15);
      },
    },
    {
      id: "camera",
      badge: "ABOUT US",
      title: "เกี่ยวกับเรา",
      subtitle: "การเดินทางของเรา",
      x: 22,
      y: 60,
      direction: "right",
      action: () => navigateToPage("about", 22, 60),
    },
    {
      id: "notebook",
      badge: "TRAIN JOURNEY",
      title: "เส้นทางรถไฟหรู",
      subtitle: "บันทึกการเดินทางสุดคลาสสิก",
      x: 48,
      y: 70,
      direction: "top",
      action: () => {
        setTourCategory("train");
        navigateToPage("tours", 48, 70);
      },
    },
    {
      id: "coffee",
      badge: "3D ROUTE",
      title: "จำลองเส้นทางบิน 3D",
      subtitle: `ชมเส้นทาง ${origin.toUpperCase()} → ${dest.toUpperCase()}`,
      x: 76,
      y: 58,
      direction: "left",
      action: () => {
        startRouteExperience(dest);
        fetchFlights();
      },
    },
    {
      id: "passport",
      badge: "CONTACT US",
      title: "ติดต่อเรา & เช็กสถานะ",
      subtitle: "ปรึกษา Concierge และลงนามเอกสาร",
      x: 79,
      y: 83,
      direction: "left",
      action: () => navigateToPage("contact", 79, 83),
    },
    {
      id: "laptop",
      badge: "ALL PACKAGES",
      title: "แพ็กเกจทัวร์ทั้งหมด",
      subtitle: "สำรวจโปรแกรมท่องเที่ยวทุกหมวด",
      x: 88,
      y: 24,
      direction: "left",
      action: () => {
        setTourCategory("all");
        navigateToPage("tours", 88, 24);
      },
    },
  ];

  // ดึงพิกัดของจุดที่กำลังชี้เพื่อทำ Focal Zoom & Spotlight
  const activeItem = deskHotspots.find((h) => h.id === activeHotspot);

  // Load Airports
  useEffect(() => {
    let isMountedLocal = true;
    async function loadAirports() {
      try {
        const res = await fetch("https://api.travelpayouts.com/data/en/cities.json");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data)) {
          const apiList: AirportItem[] = data
            .filter((c: any) => c?.code && c?.name)
            .map((c: any) => ({
              code: String(c.code).toUpperCase(),
              name: String(c.name),
              city: String(c.name),
              country: c.country_code || "",
            }));

          const mapByCode = new Map<string, AirportItem>();
          POPULAR_AIRPORTS.forEach((item) => mapByCode.set(item.code, item));
          apiList.forEach((item) => {
            if (!mapByCode.has(item.code)) mapByCode.set(item.code, item);
          });

          if (isMountedLocal) setAirports(Array.from(mapByCode.values()));
        }
      } catch (err) {
        console.warn("ใช้ฐานข้อมูลสนามบินเริ่มต้น", err);
      }
    }
    loadAirports();
    return () => {
      isMountedLocal = false;
    };
  }, []);

  const fetchFlights = async () => {
    setIsFlightLoading(true);
    setFlightError(null);
    setSelectedAirlineFlights({});
    try {
      const params = new URLSearchParams({
        origin,
        dest,
        date: flightDate,
        returnDate,
        cabin,
        airline,
        tripType,
      });
      const res = await fetch(`/api/flights?${params.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success) {
        setFlights(Array.isArray(json.data) ? (json.data as Flight[]) : []);
      } else {
        setFlights([]);
        setFlightError(json.error || "ไม่สามารถเชื่อมต่อข้อมูลเที่ยวบินได้");
      }
    } catch (err: unknown) {
      setFlights([]);
      setFlightError(err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการโหลดข้อมูล");
    } finally {
      setIsFlightLoading(false);
    }
  };

  const fetchTours = async () => {
    setIsTourLoading(true);
    try {
      const res = await fetch("/api/tours", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && Array.isArray(json.data)) setTours(json.data);
      else setTours([]);
    } catch {
      setTours([]);
    } finally {
      setIsTourLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const json = await res.json();
        setOrders(Array.isArray(json.data) ? (json.data as Order[]) : []);
      }
    } catch {}
  };

  useEffect(() => {
    fetchTours();
    fetchOrders();
  }, []);

  const formatMoney = (amountThb: number) => `฿ ${amountThb.toLocaleString()}`;

  const displayedTours: Tour[] =
    tourCategory === "all"
      ? tours
      : tours.filter((tour: Tour) => tour.category === tourCategory);

  const handleBookingSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!customerForm.name.trim() || !customerForm.email.trim())
      return alert("กรุณาระบุชื่อและอีเมล");

    const total = selectedProduct.price * customerForm.paxCount;
    const bookingPayload = {
      clientName: customerForm.name.trim(),
      clientEmail: customerForm.email.trim(),
      clientPhone: customerForm.phone.trim(),
      itemName: selectedProduct.title,
      amount: total,
      paxCount: customerForm.paxCount,
      date: new Date().toISOString().split("T")[0],
    };

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "เกิดข้อผิดพลาดในการบันทึกข้อมูลการจอง");
      }

      const confirmedOrder: Order = json.data;
      await fetchOrders();
      setOrderModalOpen(false);
      setTrackRefInput(confirmedOrder.bookingRef);
      setTrackedBooking(confirmedOrder);
      navigateToPage("contact", 79, 83);
      alert(`🎉 ยืนยันการจองเรียบร้อย! รหัสจองของคุณคือ: ${confirmedOrder.bookingRef}`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "การจองล้มเหลว กรุณาลองใหม่อีกครั้ง");
    }
  };

  const handleTrackBooking = async () => {
    const trimmed = trackRefInput.trim().toUpperCase();
    if (!trimmed) return alert("กรุณาระบุรหัสการจอง");
    try {
      const res = await fetch(`/api/bookings?ref=${encodeURIComponent(trimmed)}`);
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setTrackedBooking(json.data as Order);
        return;
      }
      alert("ไม่พบรหัสการจองนี้ในระบบ");
      setTrackedBooking(null);
    } catch {
      alert("เกิดข้อผิดพลาดในการตรวจสอบรหัสการจอง");
      setTrackedBooking(null);
    }
  };

  const handleConfirmSignature = async () => {
    if (!signatureName.trim()) return alert("กรุณาระบุชื่อผู้ลงนาม");
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingRef: activeSignRef, signature: signatureName.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "ไม่สามารถบันทึกลายเซ็นได้");

      await fetchOrders();
      if (trackedBooking && trackedBooking.bookingRef === activeSignRef) {
        setTrackedBooking({ ...trackedBooking, isSigned: true, status: "signed" });
      }
      setSignModalOpen(false);
      setSignatureName("");
      alert("ลงนามรับรองเอกสารดิจิทัลสำเร็จ!");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลงนาม");
    }
  };

  const groupedFlights = Object.values(
    flights.reduce((acc, flight) => {
      const code = flight.airlineCode || flight.airline;
      if (!acc[code]) {
        acc[code] = { airline: flight.airline, airlineCode: code, outbound: [], inbound: [] };
      }
      if (flight.direction?.includes("ขากลับ")) acc[code].inbound.push(flight);
      else acc[code].outbound.push(flight);
      return acc;
    }, {} as Record<string, { airline: string; airlineCode: string; outbound: Flight[]; inbound: Flight[] }>)
  );

  useEffect(() => {
    if (flights.length > 0) {
      const initialSelection: Record<string, { outbound?: Flight; inbound?: Flight }> = {};
      groupedFlights.forEach((group) => {
        initialSelection[group.airlineCode] = {
          outbound: group.outbound.length > 0 ? group.outbound[0] : undefined,
          inbound: group.inbound.length > 0 ? group.inbound[0] : undefined,
        };
      });
      setSelectedAirlineFlights(initialSelection);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flights]);

  const handleSelectFlight = (airlineCode: string, type: "outbound" | "inbound", flight: Flight) => {
    setSelectedAirlineFlights((prev) => ({
      ...prev,
      [airlineCode]: { ...prev[airlineCode], [type]: flight },
    }));
  };

  const filterAirports = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return airports.slice(0, 20);
    return airports
      .filter(
        (item) =>
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          (item.city && item.city.toLowerCase().includes(q))
      )
      .slice(0, 30);
  };

  const renderFlightPill = (
    flight: Flight,
    label: string,
    isSelected: boolean,
    onClick: () => void,
    keyProp: string | number
  ) => {
    const stopsCount = flight.stops || 0;
    return (
      <div
        key={keyProp}
        onClick={onClick}
        className={`mb-5 cursor-pointer transition-all duration-200 ${
          isSelected
            ? "opacity-100 ring-2 ring-[#D8B978] rounded-[28px]"
            : "opacity-55 hover:opacity-85"
        }`}
      >
        <div
          className={`flex flex-col md:flex-row border ${
            isSelected ? "border-transparent shadow-md" : "border-[#C5B9D5]"
          } rounded-[28px] overflow-hidden bg-white`}
        >
          <div className="flex items-center gap-3 px-6 py-3.5 border-b md:border-b-0 md:border-r border-[#C5B9D5] min-w-[240px]">
            <div className="w-12 h-12 rounded-full bg-[#5B4181] flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-inner">
              {flight.airlineCode?.slice(0, 2) || "FL"}
            </div>
            <div className="flex flex-col">
              {label && <span className="text-sm font-extrabold text-gray-900">{label}</span>}
              <span className="text-xs text-gray-600 font-bold">
                {flight.airline} ({flight.airlineCode})
              </span>
              <span className="text-[10px] text-gray-400 font-medium">
                Flight No: {flight.flightNo}
              </span>
            </div>
          </div>

          <div className="flex-1 px-6 py-4 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto flex-1">
              <div
                className={`text-white px-4 py-2 rounded-full font-bold text-base shadow-sm tracking-widest shrink-0 ${
                  isSelected ? "bg-[#5B4181]" : "bg-gray-400"
                }`}
              >
                {flight.deptTime.replace(":", " : ")}
              </div>

              <div className="flex flex-col items-center flex-1 px-2">
                <span className="text-[10px] text-gray-400 font-bold mb-1.5">
                  {flight.duration || "-"}
                </span>
                <div className="w-full flex items-center justify-center gap-2">
                  <span className="text-sm font-extrabold text-gray-700">{flight.origin}</span>
                  <div className="flex-1 relative flex items-center justify-center min-w-[40px] max-w-[80px]">
                    <div className="w-full h-[2px] bg-gray-300 rounded-full" />
                    {stopsCount > 0 ? (
                      <div
                        className="absolute w-3 h-3 bg-white border-2 border-[#5B4181] rounded-full z-10"
                        title={`แวะพักที่ ${flight.stopDetails}`}
                      />
                    ) : (
                      <div className="absolute w-2.5 h-2.5 bg-green-500 rounded-full z-10" />
                    )}
                  </div>
                  <span className="text-sm font-extrabold text-gray-700">{flight.dest}</span>
                </div>
                <span
                  className={`text-[9px] font-extrabold mt-2 ${
                    stopsCount > 0 ? "text-[#5B4181]" : "text-green-600"
                  }`}
                >
                  {stopsCount > 0
                    ? `${stopsCount} Stop (${flight.stopDetails || "Transit"})`
                    : "Direct Flight"}
                </span>
              </div>

              <div
                className={`px-4 py-2 rounded-xl font-bold text-base shadow-sm tracking-widest shrink-0 ${
                  isSelected ? "text-[#5B4181] bg-[#F4F1F8]" : "text-gray-500 bg-gray-100"
                }`}
              >
                {flight.arrTime?.replace(":", " : ")}
              </div>
            </div>

            <div className="text-right flex flex-col justify-center w-full sm:w-auto border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0 mt-3 sm:mt-0">
              <span className="text-xs font-bold text-gray-400">ราคา/ท่าน</span>
              <span
                className={`text-lg font-extrabold ${
                  isSelected ? "text-[#5B4181]" : "text-gray-500"
                }`}
              >
                {formatMoney(Number(flight.customPrice))}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isMounted) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#120E0B] text-white font-sans antialiased overflow-x-hidden">
      {/* =========================================================
          MINIMAL STICKY NAVBAR (แสดงเฉพาะเมื่ออยู่ในหน้าย่อย)
      ========================================================= */}
      <AnimatePresence>
        {currentPage !== "desk" && (
          <motion.header
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="sticky top-0 z-40 border-b border-[#D8B978]/20 bg-[#17130F]/88 backdrop-blur-xl"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
              {/* Left: Back to Desk + Logo */}
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={backToDesk}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D8B978]/40 bg-[#D8B978]/10 text-[#F4D79C] text-xs font-bold hover:bg-[#D8B978] hover:text-[#17130F] transition-all cursor-pointer"
                >
                  <span>←</span>
                  <span>กลับหน้าโต๊ะ</span>
                </button>

                <button
                  type="button"
                  onClick={backToDesk}
                  className="flex items-center gap-2.5 text-left cursor-pointer"
                >
                  <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 p-1">
                    <Image
                      src="/images/S__17580066 - Edited - Edited.png"
                      alt="Majesty Logo"
                      width={40}
                      height={40}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="hidden sm:block">
                    <span className="text-sm font-serif font-bold tracking-[0.2em] text-[#F4D79C] block leading-none">
                      MAJESTY
                    </span>
                    <span className="text-[8px] tracking-[0.26em] text-white/55 uppercase block mt-0.5">
                      Travel & Concierge
                    </span>
                  </div>
                </button>
              </div>

              {/* Center: Navigation Links */}
              <nav className="flex items-center gap-1 sm:gap-6 overflow-x-auto">
                {(
                  [
                    { id: "flights", label: "เที่ยวบิน", x: 24, y: 33 },
                    { id: "tours", label: "แพ็กเกจทัวร์", x: 88, y: 24 },
                    { id: "about", label: "เกี่ยวกับเรา", x: 22, y: 60 },
                    { id: "contact", label: "ติดต่อเรา & เช็กสถานะ", x: 79, y: 83 },
                  ] as const
                ).map((nav) => {
                  const isActive = currentPage === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => navigateToPage(nav.id, nav.x, nav.y)}
                      className={`relative px-2.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                        isActive ? "text-[#F4D79C]" : "text-white/60 hover:text-white"
                      }`}
                    >
                      {nav.label}
                      {isActive && (
                        <motion.div
                          layoutId="nav-gold-underline"
                          className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#D8B978]"
                        />
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Right: Quick 3D Globe Button */}
              <button
                type="button"
                onClick={() => {
                  startRouteExperience(dest);
                  fetchFlights();
                }}
                className="hidden lg:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8B978]/50 text-[#F4D79C] text-xs font-bold hover:bg-[#D8B978] hover:text-[#17130F] transition-all cursor-pointer"
              >
                <span>🌍</span>
                <span>จำลองเส้นทาง 3D</span>
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* =========================================================
          CINEMATIC PAGE TRANSITION WRAPPER
      ========================================================= */}
      <AnimatePresence mode="wait">
        {currentPage === "desk" ? (
          /* =====================================================
             VIEW 0: FULL-SCREEN INTERACTIVE DESK
          ===================================================== */
          <motion.div
            key="page-desk"
            initial={
              hasNavigatedOnce
                ? { opacity: 0, scale: 1.35, filter: "blur(6px)" }
                : { opacity: 0, scale: 1 }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.9, filter: "blur(8px)" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: `${transitionOrigin.x}% ${transitionOrigin.y}%`,
            }}
            className="relative min-h-screen w-full flex flex-col items-center justify-center"
          >
            {/* TOP OVERLAY BAR: LOGO AREA + SHOW ALL MENU TOGGLE */}
            <div className="pointer-events-none fixed top-0 left-0 right-0 z-40 flex items-start justify-between p-4 sm:p-6 bg-gradient-to-b from-[#120E0B]/80 via-[#120E0B]/30 to-transparent">
              {/* LOGO AREA */}
              <div className="pointer-events-auto flex items-center gap-3.5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl border border-[#D8B978]/35 bg-[#17130F]/75 backdrop-blur-xl shadow-[0_12px_35px_rgba(0,0,0,0.45)]">
                <div className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0 rounded-xl bg-white/5 p-1">
                  <Image
                    src="/images/S__17580066 - Edited - Edited.png"
                    alt="Majesty Logo"
                    width={64}
                    height={64}
                    className="w-full h-full object-contain"
                    priority
                  />
                </div>
                <div className="pr-1">
                  <span className="text-lg sm:text-xl font-serif font-bold tracking-[0.22em] text-[#F4D79C] block leading-none">
                    MAJESTY
                  </span>
                  <span className="text-[9px] sm:text-[10px] tracking-[0.28em] block text-white/65 uppercase mt-1">
                    Travel & Concierge
                  </span>
                </div>
              </div>

              {/* Toggle Show All Labels (Desktop) */}
              <button
                type="button"
                onClick={() => setShowAllHotspots((prev) => !prev)}
                className={`pointer-events-auto hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold border backdrop-blur-xl transition-all shadow-lg cursor-pointer ${
                  showAllHotspots
                    ? "bg-[#D8B978] text-[#17130F] border-[#F4D79C]"
                    : "bg-[#17130F]/75 text-[#F4D79C] border-[#D8B978]/40 hover:bg-[#17130F]/95"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    showAllHotspots ? "bg-[#17130F]" : "bg-[#F4D79C] animate-pulse"
                  }`}
                />
                {showAllHotspots ? "ซ่อนป้ายเมนูทั้งหมด" : "แสดงเมนูทั้งหมด"}
              </button>
            </div>

            {/* MAIN INTERACTIVE DESK STAGE */}
            <div className="relative w-full flex-1 flex flex-col items-center justify-center p-0 sm:p-4">
              <div className="relative w-full max-w-[1440px] aspect-[1024/680] sm:max-h-[calc(100vh-2rem)] sm:w-auto sm:rounded-[28px] overflow-hidden sm:border sm:border-[#D8B978]/25 shadow-[0_30px_100px_rgba(0,0,0,0.75)] select-none bg-[#1A1512]">
                {/* ภาพโต๊ะใบเดียว: ขยายนูนพุ่งเข้าหาจุดที่ชี้ */}
                <motion.img
                  src="/images/Gemini_Generated_Image_nv87eonv87eonv87.jpeg"
                  alt="Majesty Interactive Travel Desk"
                  animate={{
                    scale: activeItem ? 1.08 : 1,
                  }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: activeItem
                      ? `${activeItem.x}% ${activeItem.y}%`
                      : "50% 50%",
                  }}
                  className="w-full h-full object-cover block"
                />

                {/* แสงสปอตไลต์เจาะเฉพาะจุดที่ชี้ + ดรอปแสงรอบข้างให้ดูมีมิติ */}
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    activeItem ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    background: activeItem
                      ? `radial-gradient(circle 190px at ${activeItem.x}% ${activeItem.y}%, rgba(255,245,220,0.14) 0%, rgba(18,14,11,0.58) 100%)`
                      : "none",
                  }}
                />

                {/* Interactive Hotspots Layer (Desktop / Tablet) */}
                <div className="hidden sm:block absolute inset-0">
                  {deskHotspots.map((item) => {
                    const isOpen = showAllHotspots || activeHotspot === item.id;
                    const isFocused = activeHotspot === item.id;

                    return (
                      <div
                        key={item.id}
                        style={{ left: `${item.x}%`, top: `${item.y}%` }}
                        onMouseEnter={() => setActiveHotspot(item.id)}
                        onMouseLeave={() => setActiveHotspot(null)}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          isFocused ? "z-30" : "z-20"
                        }`}
                      >
                        {/* Spotlight Glow รอบวัตถุเมื่อชี้ */}
                        <motion.div
                          animate={{
                            scale: isFocused ? 1.25 : 0.7,
                            opacity: isFocused ? 1 : 0,
                          }}
                          transition={{ duration: 0.3 }}
                          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-[radial-gradient(circle,rgba(244,215,156,0.38)_0%,rgba(216,185,120,0.08)_55%,transparent_75%)] border border-[#F4D79C]/45"
                        />

                        {/* ปุ่มจุดชี้บนวัตถุ */}
                        <button
                          type="button"
                          onClick={item.action}
                          aria-label={item.title}
                          className="relative group flex items-center justify-center w-11 h-11 rounded-full focus:outline-none cursor-pointer"
                        >
                          <span className="absolute inset-1.5 rounded-full bg-[#F4D79C]/40 animate-ping" />
                          <span
                            className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 transition-all duration-300 shadow-lg ${
                              isOpen
                                ? "bg-[#D8B978] border-white scale-115"
                                : "bg-[#17130F]/80 border-[#F4D79C] group-hover:scale-115"
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                isOpen ? "bg-[#17130F]" : "bg-[#F4D79C]"
                              }`}
                            />
                          </span>
                        </button>

                        {/* เมนูที่เด้งออกมาจากวัตถุเมื่อชี้ */}
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{
                                opacity: 0,
                                scale: 0.9,
                                x:
                                  item.direction === "right"
                                    ? -12
                                    : item.direction === "left"
                                    ? 12
                                    : 0,
                                y: item.direction === "top" ? 12 : 0,
                              }}
                              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                              exit={{
                                opacity: 0,
                                scale: 0.92,
                                x:
                                  item.direction === "right"
                                    ? -8
                                    : item.direction === "left"
                                    ? 8
                                    : 0,
                                y: item.direction === "top" ? 8 : 0,
                              }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              onClick={item.action}
                              className={`absolute cursor-pointer flex items-center ${
                                item.direction === "right"
                                  ? "left-full top-1/2 -translate-y-1/2 flex-row"
                                  : item.direction === "left"
                                  ? "right-full top-1/2 -translate-y-1/2 flex-row-reverse"
                                  : "bottom-full left-1/2 -translate-x-1/2 flex-col-reverse"
                              }`}
                            >
                              {/* เส้นเชื่อมสีทอง */}
                              <div
                                className={
                                  item.direction === "top"
                                    ? "w-[1.5px] h-7 bg-gradient-to-t from-[#F4D79C] to-[#D8B978]/40"
                                    : item.direction === "right"
                                    ? "h-[1.5px] w-7 bg-gradient-to-r from-[#F4D79C] to-[#D8B978]/40"
                                    : "h-[1.5px] w-7 bg-gradient-to-l from-[#F4D79C] to-[#D8B978]/40"
                                }
                              />

                              {/* การ์ดเมนู Glassmorphism */}
                              <div className="min-w-[200px] max-w-[240px] rounded-2xl border border-[#D8B978]/60 bg-[#17130F]/90 backdrop-blur-xl px-4 py-3 text-left shadow-[0_16px_40px_rgba(0,0,0,0.55)] hover:border-[#F4D79C] hover:bg-[#221B15]/95 transition-all">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[9px] font-bold tracking-[0.24em] text-[#D8B978] uppercase">
                                    {item.badge}
                                  </span>
                                  <span className="text-xs text-[#F4D79C]">➔</span>
                                </div>
                                <div className="text-sm font-extrabold text-white mt-0.5 leading-snug">
                                  {item.title}
                                </div>
                                {item.subtitle && (
                                  <div className="text-[11px] text-white/65 font-medium mt-0.5 leading-snug">
                                    {item.subtitle}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Floating Hint (Desktop) */}
                <div className="hidden sm:flex pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 items-center gap-2 px-4 py-1.5 rounded-full bg-[#17130F]/75 border border-[#D8B978]/30 backdrop-blur-md text-[11px] text-white/80 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F4D79C] animate-pulse" />
                  เลื่อนเมาส์ชี้ที่วัตถุบนโต๊ะเพื่อเปิดเมนู • คลิกเพื่อเข้าสู่หน้าบริการ
                </div>
              </div>

              {/* Mobile Menu Grid */}
              <div className="w-full p-4 grid grid-cols-2 gap-2.5 sm:hidden">
                {deskHotspots.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className="text-left p-3.5 rounded-2xl bg-[#1C1612] border border-[#D8B978]/30 active:scale-[0.98] transition-all"
                  >
                    <span className="text-[9px] font-bold tracking-widest text-[#D8B978] uppercase block">
                      {item.badge}
                    </span>
                    <span className="text-xs font-extrabold text-white block mt-1">
                      {item.title}
                    </span>
                    {item.subtitle && (
                      <span className="text-[10px] text-white/55 block mt-0.5 line-clamp-1">
                        {item.subtitle}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          /* =====================================================
             SUBPAGES CONTAINER (มีแอนิเมชันเข้า-ออกนุ่มนวล)
          ===================================================== */
          <motion.main
            key={`page-${currentPage}`}
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-[calc(100vh-65px)] bg-[#F8F9FA] text-gray-900 py-10 px-4 sm:px-6"
          >
            {/* ---------------------------------------------------
                SUBPAGE 1: FLIGHTS (เปิดจาก แผนที่)
            --------------------------------------------------- */}
            {currentPage === "flights" && (
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="border-l-4 border-[#5B4181] pl-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#5B4181]">
                    Majesty Flight Concierge
                  </span>
                  <h1 className="text-3xl font-extrabold text-gray-900 mt-1">ค้นหาเที่ยวบิน</h1>
                  <p className="text-sm text-gray-500 font-medium mt-1">
                    เลือกเส้นทางและวันเดินทาง พร้อมสัมผัสประสบการณ์แสดงเส้นทางบินบนลูกโลก 3D
                  </p>
                </div>

                <div className="rounded-[28px] border border-gray-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                  <div className="flex gap-6 border-b border-gray-100 pb-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="tripType"
                        checked={tripType === "oneway"}
                        onChange={() => setTripType("oneway")}
                        className="accent-[#5B4181] w-4 h-4 cursor-pointer"
                      />
                      <span
                        className={`text-sm font-bold ${
                          tripType === "oneway" ? "text-[#5B4181]" : "text-gray-500"
                        }`}
                      >
                        เที่ยวเดียว
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="tripType"
                        checked={tripType === "roundtrip"}
                        onChange={() => setTripType("roundtrip")}
                        className="accent-[#5B4181] w-4 h-4 cursor-pointer"
                      />
                      <span
                        className={`text-sm font-bold ${
                          tripType === "roundtrip" ? "text-[#5B4181]" : "text-gray-500"
                        }`}
                      >
                        ไป-กลับ
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {/* ORIGIN */}
                    <div ref={originRef} className="relative">
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        ต้นทาง (เมือง/สนามบิน)
                      </label>
                      <input
                        type="text"
                        value={origin}
                        onChange={(e) => {
                          setOrigin(e.target.value);
                          setShowOriginSuggestions(true);
                        }}
                        onFocus={() => setShowOriginSuggestions(true)}
                        placeholder="BKK หรือ Bangkok"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      />
                      {showOriginSuggestions && (
                        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
                          {filterAirports(origin).map((item) => (
                            <button
                              key={item.code}
                              type="button"
                              onClick={() => {
                                setOrigin(item.code);
                                setShowOriginSuggestions(false);
                              }}
                              className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-0"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-900">{item.code}</span>
                                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold">
                                  {item.country || "Airport"}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                {item.name} {item.city ? `(${item.city})` : ""}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* DESTINATION */}
                    <div ref={destRef} className="relative">
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        ปลายทาง (เมือง/สนามบิน)
                      </label>
                      <input
                        type="text"
                        value={dest}
                        onChange={(e) => {
                          setDest(e.target.value);
                          setShowDestSuggestions(true);
                        }}
                        onFocus={() => setShowDestSuggestions(true)}
                        placeholder="NRT หรือ Tokyo"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      />
                      {showDestSuggestions && (
                        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-56 overflow-y-auto">
                          {filterAirports(dest).map((item) => (
                            <button
                              key={item.code}
                              type="button"
                              onClick={() => {
                                setDest(item.code);
                                setShowDestSuggestions(false);
                              }}
                              className="w-full text-left px-4 py-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-0"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-900">{item.code}</span>
                                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold">
                                  {item.country || "Airport"}
                                </span>
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                {item.name} {item.city ? `(${item.city})` : ""}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* DEPARTURE DATE */}
                    <div>
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        วันเดินทางไป
                      </label>
                      <input
                        type="date"
                        value={flightDate}
                        onChange={(e) => setFlightDate(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      />
                    </div>

                    {/* RETURN DATE */}
                    <div className={tripType === "oneway" ? "opacity-40 pointer-events-none" : ""}>
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        วันเดินทางกลับ
                      </label>
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        disabled={tripType === "oneway"}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      />
                    </div>

                    {/* AIRLINE */}
                    <div>
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        สายการบิน
                      </label>
                      <select
                        value={airline}
                        onChange={(e) => setAirline(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      >
                        <option value="">ทั้งหมด</option>
                        {AIRLINE_OPTIONS.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* CABIN */}
                    <div>
                      <label className="text-xs text-gray-500 font-bold block mb-1.5">
                        ชั้นโดยสาร
                      </label>
                      <select
                        value={cabin}
                        onChange={(e) => setCabin(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-none focus:border-[#5B4181]"
                      >
                        <option value="economy">Economy</option>
                        <option value="business">Business</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        startRouteExperience(dest);
                        fetchFlights();
                      }}
                      disabled={isFlightLoading}
                      className="w-full sm:w-auto px-10 py-3.5 rounded-xl bg-[#5B4181] hover:bg-[#463266] text-white font-extrabold text-sm transition-all shadow-lg disabled:opacity-60 cursor-pointer"
                    >
                      {isFlightLoading ? "กำลังค้นหา..." : "ค้นหาเที่ยวบิน & แสดงเส้นทาง 3D"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------
                SUBPAGE 2: TOURS (เปิดจาก โพลารอยด์ / สมุด / โน้ตบุ๊ก)
            --------------------------------------------------- */}
            {currentPage === "tours" && (
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-l-4 border-[#5B4181] pl-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#5B4181]">
                      Curated Packages
                    </span>
                    <h1 className="text-3xl font-extrabold text-gray-900 mt-1">
                      แพ็กเกจทัวร์คัดสรรพิเศษ
                    </h1>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {(["all", "luxury", "train", "culture"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setTourCategory(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all capitalize cursor-pointer ${
                          tourCategory === cat
                            ? "bg-[#5B4181] text-white shadow-sm"
                            : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {cat === "all" ? "ทั้งหมด" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {isTourLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-[340px] rounded-[24px] bg-white animate-pulse border border-gray-200"
                      />
                    ))}
                  </div>
                ) : displayedTours.length === 0 ? (
                  <div className="rounded-[24px] border border-gray-200 bg-white px-6 py-20 text-center">
                    <div className="text-4xl mb-3">✈️</div>
                    <h3 className="text-lg font-extrabold text-gray-900">
                      ยังไม่มีแพ็กเกจทัวร์ในหมวดนี้
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">ลองเลือกหมวดหมู่อื่นด้านบน</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {displayedTours.map((t) => (
                      <div
                        key={t.id}
                        className="flex flex-col justify-between rounded-[24px] bg-white border border-gray-200 overflow-hidden shadow-sm hover:shadow-xl transition-all"
                      >
                        {t.imageUrl && (
                          <div className="h-[200px] w-full overflow-hidden relative">
                            <img
                              src={t.imageUrl}
                              alt={t.title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                            <span className="absolute bottom-3 left-3 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#5B4181] bg-white rounded-full shadow-sm">
                              {t.highlightTag || "EXCLUSIVE"}
                            </span>
                          </div>
                        )}
                        <div className="p-6 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                              {t.title}
                            </h3>
                            <p className="text-xs font-bold text-[#00A1D6]">{t.route}</p>
                            <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                              {t.desc}
                            </p>
                          </div>
                          <div className="mt-6 pt-4 border-t border-gray-100 flex items-end justify-between">
                            <div>
                              <p className="text-[10px] text-gray-400 font-bold uppercase">
                                Starting from
                              </p>
                              <p className="text-xl font-extrabold text-[#5B4181]">
                                ฿{Number(t.price).toLocaleString()}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProduct({
                                  title: t.title,
                                  price: Number(t.price),
                                  detail: t.route,
                                });
                                setOrderModalOpen(true);
                              }}
                              className="px-4 py-2.5 rounded-xl bg-[#5B4181] hover:bg-[#463266] text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              จองเลย ➔
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ---------------------------------------------------
                SUBPAGE 3: ABOUT US (เปิดจาก กล้อง)
            --------------------------------------------------- */}
            {currentPage === "about" && (
              <div className="max-w-5xl mx-auto space-y-10">
                <div className="border-l-4 border-[#5B4181] pl-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#5B4181]">
                    Through Our Lens
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mt-1">
                    เกี่ยวกับเรา • MAJESTY Travel & Concierge
                  </h1>
                </div>

                <div className="rounded-[28px] bg-[#17130F] text-white p-8 sm:p-12 border border-[#D8B978]/35 shadow-xl space-y-6">
                  <span className="inline-flex px-3.5 py-1 rounded-full text-[10px] font-bold tracking-[0.24em] uppercase bg-[#D8B978]/15 text-[#F4D79C] border border-[#D8B978]/30">
                    Bespoke Luxury Experience
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold leading-snug text-[#F4D79C]">
                    “ทุกการเดินทางคือศิลปะที่เราออกแบบอย่างพิถีพิถันเพื่อคุณโดยเฉพาะ”
                  </h2>
                  <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                    MAJESTY Travel & Concierge ก่อตั้งขึ้นด้วยความตั้งใจในการยกระดับการเดินทางสู่มาตรฐาน
                    First-Class ตั้งแต่การคัดสรรเที่ยวบินชั้นธุรกิจและเฟิร์สคลาส เส้นทางรถไฟสุดคลาสสิก
                    ไปจนถึงทริปวัฒนธรรมส่วนตัว โดยมีทีม Concierge ดูแลใกล้ชิดทุกขั้นตอนตลอด 24 ชั่วโมง
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="text-2xl font-extrabold text-[#F4D79C]">100%</div>
                      <div className="text-xs text-white/70 font-bold mt-1">
                        ออกแบบทริปส่วนตัว (Tailor-Made)
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="text-2xl font-extrabold text-[#F4D79C]">24/7</div>
                      <div className="text-xs text-white/70 font-bold mt-1">
                        ผู้ช่วย Concierge ดูแลตลอดทริป
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="text-2xl font-extrabold text-[#F4D79C]">VIP</div>
                      <div className="text-xs text-white/70 font-bold mt-1">
                        เอกสิทธิ์สายการบินและโรงแรมชั้นนำ
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------
                SUBPAGE 4: CONTACT US & STATUS / E-SIGNATURE (เปิดจาก พาสปอร์ต)
            --------------------------------------------------- */}
            {currentPage === "contact" && (
              <div className="max-w-5xl mx-auto space-y-10">
                <div className="border-l-4 border-[#5B4181] pl-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#5B4181]">
                    Contact & Booking Status
                  </span>
                  <h1 className="text-3xl font-extrabold text-gray-900 mt-1">
                    ติดต่อเรา & ตรวจสอบสถานะการจอง
                  </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                  {/* Left: Contact Channels */}
                  <div className="lg:col-span-2 rounded-[24px] bg-[#17130F] text-white p-7 border border-[#D8B978]/35 shadow-lg space-y-5 h-fit">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D8B978]">
                        Private Concierge
                      </span>
                      <h2 className="text-xl font-extrabold mt-1">ช่องทางติดต่อด่วน</h2>
                      <p className="text-xs text-white/60 mt-1">
                        ทีมผู้เชี่ยวชาญพร้อมให้คำปรึกษาและดูแลการจองของคุณ
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      <a
                        href="https://line.me/R/ti/p/@majestytravel"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#06C755]/15 border border-[#06C755]/40 hover:bg-[#06C755]/25 transition-colors"
                      >
                        <span className="text-sm font-extrabold text-[#4CE68A]">
                          LINE Official (@majestytravel)
                        </span>
                        <span className="text-[#4CE68A]">➔</span>
                      </a>

                      <a
                        href="https://wa.me/66800000000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#D8B978]/50 transition-colors"
                      >
                        <span className="text-sm font-extrabold text-white">WhatsApp VIP</span>
                        <span className="text-[#F4D79C]">➔</span>
                      </a>

                      <a
                        href="tel:+6620000000"
                        className="flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#D8B978]/15 border border-[#D8B978]/40 hover:bg-[#D8B978]/25 transition-colors"
                      >
                        <span className="text-sm font-extrabold text-[#F4D79C]">
                          โทร 02-000-0000
                        </span>
                        <span className="text-[#F4D79C]">☎</span>
                      </a>
                    </div>
                  </div>

                  {/* Right: Booking Status & E-Signature */}
                  <div className="lg:col-span-3 rounded-[24px] bg-white border border-gray-200 p-7 shadow-sm space-y-6">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#5B4181]">
                        Booking & E-Signature
                      </span>
                      <h2 className="text-xl font-extrabold text-gray-900 mt-1">
                        ตรวจสอบสถานะ & ลงนามเอกสาร
                      </h2>
                    </div>

                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="รหัสจอง เช่น MJ-2026-XXXXXX"
                        value={trackRefInput}
                        onChange={(e) => setTrackRefInput(e.target.value)}
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:border-[#5B4181] uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleTrackBooking}
                        className="px-7 py-3 rounded-xl bg-[#5B4181] hover:bg-[#463266] text-white font-bold text-sm shadow-md cursor-pointer"
                      >
                        ตรวจสอบ
                      </button>
                    </div>

                    {trackedBooking && (
                      <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 space-y-5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                          <div>
                            <span className="text-xs text-gray-500 font-bold uppercase">
                              Booking Ref
                            </span>
                            <h3 className="text-xl font-extrabold text-[#5B4181] mt-0.5">
                              {trackedBooking.bookingRef}
                            </h3>
                          </div>
                          <span
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                              trackedBooking.isSigned
                                ? "bg-green-100 text-green-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {trackedBooking.isSigned ? "ลงนามเรียบร้อย" : "รอการลงนามรับรอง"}
                          </span>
                        </div>

                        <div className="space-y-3 text-sm font-bold">
                          <div className="flex justify-between">
                            <span className="text-gray-500">ชื่อผู้จอง</span>
                            <span className="text-gray-900">{trackedBooking.clientName}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-500">รายการ</span>
                            <span className="text-gray-900 text-right">
                              {trackedBooking.itemName}
                            </span>
                          </div>
                          <div className="flex justify-between pt-2 border-t border-gray-200">
                            <span className="text-gray-500">ยอดรวมสุทธิ</span>
                            <span className="text-[#5B4181] text-lg font-extrabold">
                              {formatMoney(trackedBooking.amount)}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveInvoice(trackedBooking);
                              setIsTaxInvoice(false);
                              setInvoiceModalOpen(true);
                            }}
                            className="flex-1 py-3 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-bold text-sm hover:bg-gray-50 cursor-pointer"
                          >
                            ดูใบแจ้งหนี้ / ใบกำกับภาษี
                          </button>
                          {!trackedBooking.isSigned ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSignRef(trackedBooking.bookingRef);
                                setSignModalOpen(true);
                              }}
                              className="flex-1 py-3 rounded-xl bg-[#5B4181] hover:bg-[#463266] text-white font-bold text-sm shadow-md cursor-pointer"
                            >
                              ลงนามรับรองเอกสาร
                            </button>
                          ) : (
                            <div className="flex-1 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 font-extrabold text-sm text-center">
                              ✓ ลงนามเรียบร้อย
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.main>
        )}
      </AnimatePresence>

      {/* =========================================================
          CINEMATIC 3D GLOBE ROUTE EXPERIENCE
      ========================================================= */}
      <AnimatePresence>
        {routeExperiencePhase !== "idle" && (
          <div className="fixed inset-0 z-[70] pointer-events-none">
            <motion.div
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{
                opacity: routeExperiencePhase === "arc" ? 0 : 1,
                backdropFilter: routeExperiencePhase === "arc" ? "blur(0px)" : "blur(12px)",
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              onClick={closeRouteExperience}
              className={`absolute inset-0 bg-[#120F0C]/55 ${
                routeExperiencePhase === "card" ? "pointer-events-auto" : "pointer-events-none"
              }`}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.86, y: 24 }}
              animate={{
                opacity: routeExperiencePhase === "card" ? 0.62 : 1,
                scale:
                  routeExperiencePhase === "focus" || routeExperiencePhase === "card" ? 0.96 : 1,
                y: routeExperiencePhase === "focus" || routeExperiencePhase === "card" ? -18 : 0,
              }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-1/2 h-[min(92vw,760px)] w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2"
            >
              <Globe
                width={760}
                height={760}
                backgroundColor="rgba(0,0,0,0)"
                globeImageUrl="//cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg"
                bumpImageUrl="//cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png"
                showAtmosphere={true}
                atmosphereColor="#C5A880"
                atmosphereAltitude={0.16}
                showGraticules={true}
                enablePointerInteraction={false}
                pointsData={routeGlobePoints}
                pointLat={(d: any) => d.lat}
                pointLng={(d: any) => d.lng}
                pointColor={(d: any) => d.color}
                pointAltitude={(d: any) => d.altitude}
                pointRadius={(d: any) => d.radius}
                pointLabel={(d: any) => d.label}
                pointsMerge={false}
                ringsData={
                  routeExperiencePhase === "focus" || routeExperiencePhase === "card"
                    ? [routeDestinationPoint]
                    : []
                }
                ringLat={(d: any) => d.lat}
                ringLng={(d: any) => d.lng}
                ringColor={() => "rgba(218, 191, 142, 0.95)"}
                ringMaxRadius={5}
                ringPropagationSpeed={3}
                ringRepeatPeriod={0}
                arcsData={routeArcVisible ? routeArcData : []}
                arcStartLat={(d: any) => d.startLat}
                arcStartLng={(d: any) => d.startLng}
                arcEndLat={(d: any) => d.endLat}
                arcEndLng={(d: any) => d.endLng}
                arcAltitude={0.28}
                arcColor={() => ["rgba(246, 218, 166, 0.35)", "#D8B978", "#FFF1C9"]}
                arcStroke={1.2}
                arcDashLength={1}
                arcDashGap={0}
                arcDashAnimateTime={0}
                arcsTransitionDuration={0}
                onGlobeReady={() => {
                  globeRef.current?.pointOfView(routeDestinationPoint, 1450);
                }}
                ref={globeRef}
              />
            </motion.div>

            {/* ROUTE LABEL */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: routeExperiencePhase === "card" ? 0 : 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute left-1/2 top-[12%] -translate-x-1/2 text-center text-white"
            >
              <div className="text-[10px] uppercase tracking-[0.42em] text-[#D8B978]">
                Majesty Private Route
              </div>
              <div className="mt-2 text-lg font-serif tracking-[0.18em] sm:text-xl">
                {origin.toUpperCase()}
                <span className="mx-2 text-[#D8B978]">→</span>
                {routeExperienceDestination.toUpperCase()}
              </div>
            </motion.div>

            {/* FLIGHT SELECTION POPUP */}
            <AnimatePresence>
              {routeExperiencePhase === "card" && (
                <motion.div
                  initial={{ opacity: 0, y: 70, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 40, scale: 0.97 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-auto absolute left-1/2 top-1/2 z-30 w-[calc(100vw-24px)] max-w-[760px] -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="relative flex max-h-[82vh] flex-col overflow-hidden rounded-[28px] border border-[#D8B978]/55 bg-[#17130F]/94 shadow-[0_30px_100px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
                    <div className="relative z-10 shrink-0 border-b border-white/10 px-5 py-5 sm:px-7 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[9px] uppercase tracking-[0.34em] text-[#D8B978]">
                          Curated by Majesty
                        </div>
                        <h3 className="mt-1.5 text-xl font-serif text-white sm:text-2xl">
                          Select Your Flight
                        </h3>
                        <p className="mt-1 text-xs text-white/50 sm:text-sm">
                          {origin.toUpperCase()}
                          <span className="mx-2 text-[#D8B978]">→</span>
                          {routeExperienceDestination.toUpperCase()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeRouteExperience}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xl text-white/60 hover:text-[#D8B978]"
                      >
                        ×
                      </button>
                    </div>

                    <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                      {isFlightLoading ? (
                        <div className="flex min-h-[240px] items-center justify-center text-center">
                          <div>
                            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-[#D8B978] border-t-transparent" />
                            <p className="text-sm font-bold text-white/70">
                              กำลังค้นหาเที่ยวบินที่ดีที่สุด...
                            </p>
                          </div>
                        </div>
                      ) : flightError ? (
                        <div className="rounded-2xl border border-red-400/20 bg-red-500/10 px-5 py-10 text-center text-red-300">
                          <p className="font-bold">ไม่สามารถโหลดข้อมูลเที่ยวบินได้</p>
                          <p className="mt-2 text-xs">{flightError}</p>
                        </div>
                      ) : groupedFlights.length === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-10 text-center text-white/50">
                          <p className="font-bold">ไม่พบข้อมูลเที่ยวบินสำหรับเส้นทางนี้</p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {groupedFlights.map((group, idx) => {
                            const selection = selectedAirlineFlights[group.airlineCode] || {};
                            const totalPrice =
                              Number(selection.outbound?.customPrice || 0) +
                              Number(selection.inbound?.customPrice || 0);
                            const isReadyToBook =
                              tripType === "roundtrip"
                                ? !!(selection.outbound && selection.inbound)
                                : !!selection.outbound;

                            return (
                              <div
                                key={group.airlineCode || idx}
                                className="rounded-[22px] border border-white/10 bg-white/[0.035] p-4 sm:p-5"
                              >
                                <div className="mb-5 flex items-center justify-between gap-4">
                                  <div>
                                    <div className="text-[9px] uppercase tracking-[0.25em] text-[#D8B978]">
                                      Airline
                                    </div>
                                    <div className="mt-1 text-base font-bold text-white sm:text-lg">
                                      {group.airline}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-lg font-bold text-[#F4D79C]">
                                      ฿{totalPrice.toLocaleString()}
                                    </div>
                                    <div className="text-[8px] uppercase tracking-widest text-white/35">
                                      Total / Adult
                                    </div>
                                  </div>
                                </div>

                                {group.outbound.length > 0 && (
                                  <div className="mb-5">
                                    <h4 className="mb-3 border-l-[3px] border-[#D8B978] pl-2 text-xs font-bold text-white/80">
                                      เลือกเที่ยวบินขาไป
                                    </h4>
                                    {group.outbound.map((f, i) =>
                                      renderFlightPill(
                                        f,
                                        tripType === "roundtrip" ? "Departure Flight" : "",
                                        selection.outbound?.flightNo === f.flightNo,
                                        () => handleSelectFlight(group.airlineCode, "outbound", f),
                                        `out-${f.flightNo}-${i}`
                                      )
                                    )}
                                  </div>
                                )}

                                {tripType === "roundtrip" && group.inbound.length > 0 && (
                                  <div className="border-t border-white/10 pt-5">
                                    <h4 className="mb-3 border-l-[3px] border-[#D8B978] pl-2 text-xs font-bold text-white/80">
                                      เลือกเที่ยวบินขากลับ
                                    </h4>
                                    {group.inbound.map((f, i) =>
                                      renderFlightPill(
                                        f,
                                        "Return Flight",
                                        selection.inbound?.flightNo === f.flightNo,
                                        () => handleSelectFlight(group.airlineCode, "inbound", f),
                                        `in-${f.flightNo}-${i}`
                                      )
                                    )}
                                  </div>
                                )}

                                <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="text-[10px] font-bold text-orange-300/80">
                                    {!isReadyToBook && "* กรุณาเลือกเที่ยวบินให้ครบ"}
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!isReadyToBook}
                                    onClick={() => {
                                      setSelectedProduct({
                                        title:
                                          tripType === "roundtrip"
                                            ? `${group.airline} (ไป-กลับ) ${selection.outbound?.origin} - ${selection.inbound?.origin}`
                                            : `${group.airline} (เที่ยวเดียว) ${selection.outbound?.origin} - ${selection.outbound?.dest}`,
                                        price: totalPrice,
                                      });
                                      closeRouteExperience();
                                      setOrderModalOpen(true);
                                    }}
                                    className="w-full sm:w-auto rounded-2xl bg-[#D8B978] px-7 py-3 text-sm font-extrabold text-[#211A13] hover:bg-[#E7CC99] disabled:bg-white/10 disabled:text-white/30"
                                  >
                                    Reserve & Continue
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          BOOKING MODAL
      ========================================================= */}
      <AnimatePresence>
        {orderModalOpen && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setOrderModalOpen(false);
            }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-[#120F0C]/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-[28px] bg-white text-gray-900 p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-start border-b border-gray-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#00A1D6]">
                    Reservation
                  </span>
                  <h3 className="font-extrabold text-2xl text-gray-900 mt-1">
                    ยืนยันการสำรองบริการ
                  </h3>
                  <p className="text-sm text-[#5B4181] font-bold mt-1.5">{selectedProduct.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleBookingSubmit} className="space-y-4 text-sm font-bold">
                <div>
                  <label className="block text-gray-500 mb-1.5">ชื่อ - นามสกุล ผู้เดินทาง</label>
                  <input
                    type="text"
                    required
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#5B4181]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-500 mb-1.5">เบอร์โทรศัพท์</label>
                    <input
                      type="tel"
                      required
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#5B4181]"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 mb-1.5">อีเมล</label>
                    <input
                      type="email"
                      required
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#5B4181]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-500 mb-1.5">จำนวนผู้เดินทาง</label>
                  <input
                    type="number"
                    min={1}
                    max={9}
                    value={customerForm.paxCount}
                    onChange={(e) =>
                      setCustomerForm({ ...customerForm, paxCount: Number(e.target.value) || 1 })
                    }
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900 focus:outline-none focus:border-[#5B4181]"
                  />
                </div>
                <div className="p-5 rounded-2xl bg-[#5B4181] text-white flex justify-between items-center shadow-lg">
                  <span className="font-bold text-white/80">ยอดรวมสุทธิ</span>
                  <span className="text-2xl font-extrabold">
                    {formatMoney(selectedProduct.price * customerForm.paxCount)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gray-900 hover:bg-black text-white font-extrabold text-base shadow-xl cursor-pointer"
                >
                  ยืนยันคำสั่งจอง
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          INVOICE MODAL
      ========================================================= */}
      <AnimatePresence>
        {invoiceModalOpen && activeInvoice && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setInvoiceModalOpen(false);
            }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white text-gray-900 rounded-[28px] p-7 shadow-2xl space-y-5"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#00A1D6]">
                    Document
                  </span>
                  <h3 className="font-extrabold text-xl mt-0.5">
                    {isTaxInvoice ? "ใบกำกับภาษี" : "ใบแจ้งหนี้"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInvoiceModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-sm font-bold text-gray-600 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                <div className="flex justify-between">
                  <span>เลขที่เอกสาร:</span>
                  <span className="font-mono text-gray-900">{activeInvoice.bookingRef}</span>
                </div>
                <div className="flex justify-between">
                  <span>ลูกค้า:</span>
                  <span className="text-gray-900">{activeInvoice.clientName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>รายการ:</span>
                  <span className="text-gray-900 text-right">{activeInvoice.itemName}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 space-y-2">
                  <div className="flex justify-between">
                    <span>ราคาฐาน:</span>
                    <span className="text-gray-900">{formatMoney(activeInvoice.amount)}</span>
                  </div>
                  {isTaxInvoice && (
                    <div className="flex justify-between text-orange-500">
                      <span>VAT (7%):</span>
                      <span>{formatMoney(activeInvoice.amount * 0.07)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-extrabold text-base text-gray-900 pt-2 border-t border-gray-200">
                    <span>ยอดรวมชำระ:</span>
                    <span className="text-[#5B4181] text-xl">
                      {formatMoney(isTaxInvoice ? activeInvoice.amount * 1.07 : activeInvoice.amount)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsTaxInvoice(!isTaxInvoice)}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-bold text-xs hover:bg-gray-50 cursor-pointer"
                >
                  {isTaxInvoice ? "ดูใบแจ้งหนี้ทั่วไป" : "ดูใบกำกับภาษี"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-7 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-black cursor-pointer"
                >
                  พิมพ์
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =========================================================
          SIGNATURE MODAL
      ========================================================= */}
      <AnimatePresence>
        {signModalOpen && (
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) setSignModalOpen(false);
            }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm bg-white text-gray-900 rounded-[28px] p-7 shadow-2xl space-y-5"
            >
              <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#00A1D6]">
                    E-Signature
                  </span>
                  <h3 className="font-extrabold text-xl mt-0.5">ลงนามดิจิทัล</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSignModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs font-bold leading-relaxed bg-orange-50 p-4 rounded-xl border border-orange-100 text-orange-800">
                การลงนามนี้มีผลผูกพันยืนยันเงื่อนไขการเดินทางสำหรับรหัส{" "}
                <span className="font-extrabold font-mono">{activeSignRef}</span>
              </p>
              <div>
                <label className="block text-xs text-gray-500 font-bold mb-1.5">
                  พิมพ์ชื่อ-นามสกุล เพื่อลงนามรับรอง
                </label>
                <input
                  type="text"
                  placeholder="เช่น สมชาย วงศ์สวัสดิ์"
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 focus:outline-none focus:border-[#5B4181]"
                />
              </div>
              <div className="h-24 border-2 border-dashed border-gray-200 rounded-xl flex items-center justify-center bg-gray-50">
                {signatureName ? (
                  <span className="font-serif italic text-[#5B4181] text-3xl tracking-widest font-bold opacity-80">
                    {signatureName}
                  </span>
                ) : (
                  <span className="text-gray-300 font-bold text-sm">Preview Signature</span>
                )}
              </div>
              <button
                type="button"
                disabled={!signatureName}
                onClick={handleConfirmSignature}
                className="w-full py-3.5 rounded-xl bg-[#5B4181] hover:bg-[#463266] text-white font-extrabold text-sm shadow-md disabled:bg-gray-300 cursor-pointer"
              >
                ยืนยันการลงนาม
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}