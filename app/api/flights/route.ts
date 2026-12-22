import { NextResponse } from 'next/server';

const AIRLINE_NAMES: { [key: string]: string } = {
  "TG": "Thai Airways",
  "WE": "Thai Smile",
  "PG": "Bangkok Airways",
  "FD": "Thai AirAsia",
  "XJ": "Thai AirAsia X",
  "DD": "Nok Air",
  "SL": "Thai Lion Air",
  "VZ": "Thai Vietjet Air",
  "JL": "Japan Airlines",
  "NH": "All Nippon Airways (ANA)",
  "MM": "Peach Aviation",
  "ZG": "ZIPAIR",
  "KE": "Korean Air",
  "OZ": "Asiana Airlines",
  "CX": "Cathay Pacific",
  "SQ": "Singapore Airlines",
  "TR": "Scoot",
  "EK": "Emirates",
  "QR": "Qatar Airways",
};

// -------------------------------------------------------------
// 1. AeroDataBox (API หลัก)
// -------------------------------------------------------------
async function fetchFromAeroDataBox(origin: string, dest: string, date: string, cabin: string) {
  const rapidApiKey = process.env.RAPIDAPI_KEY;
  if (!rapidApiKey) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const headers = {
    'x-rapidapi-host': 'aerodatabox.p.rapidapi.com',
    'x-rapidapi-key': rapidApiKey,
  };

  // ดึงรอบเช้า (00:00 - 11:59)
  const urlMorning = `https://aerodatabox.p.rapidapi.com/flights/airports/iata/${origin}/${date}T00:00/${date}T11:59?direction=Departure&withCancelled=false`;
  const resMorning = await fetch(urlMorning, { headers, cache: "no-store" });
  const morningData = resMorning.ok ? await resMorning.json() : {};
  const morningDepartures = morningData.departures || [];

  // ดึงรอบบ่าย-ค่ำ (12:00 - 23:59)
  const urlEvening = `https://aerodatabox.p.rapidapi.com/flights/airports/iata/${origin}/${date}T12:00/${date}T23:59?direction=Departure&withCancelled=false`;
  const resEvening = await fetch(urlEvening, { headers, cache: "no-store" });
  const eveningData = resEvening.ok ? await resEvening.json() : {};
  const eveningDepartures = eveningData.departures || [];

  const allDepartures = [...morningDepartures, ...eveningDepartures];
  console.log(`[AeroDataBox] ทั้งหมดที่ดึงมาได้: ${allDepartures.length} ไฟลต์`);

  // ฟังก์ชันดึงรหัสสนามบินปลายทาง รองรับทุกโครงสร้างของ AeroDataBox
  const getDestinationIata = (f: any): string => {
    return (
      f.movement?.airport?.iata ||
      f.arrival?.airport?.iata ||
      f.arrival?.iata ||
      f.airport?.iata ||
      ""
    ).trim().toUpperCase();
  };

  const targetDest = dest.trim().toUpperCase();

  // กรองหาเที่ยวบินที่ตรงกับปลายทาง
  const matched = allDepartures.filter((f: any) => {
    const arrIata = getDestinationIata(f);
    
    if (targetDest === "NRT" && (arrIata === "NRT" || arrIata === "TYO")) return true;
    if (targetDest === "HND" && (arrIata === "HND" || arrIata === "TYO")) return true;
    if (targetDest === "SIN" && arrIata === "SIN") return true;

    return arrIata === targetDest;
  });

  console.log(`[AeroDataBox] พบเที่ยวบินไป ${targetDest}: ${matched.length} ไฟลต์`);

  if (matched.length === 0) {
    return [];
  }

  return matched.map((f: any) => {
    const airlineCode = (f.airline?.iata || f.airlineCode || "").toUpperCase();
    const flightNumber = f.number || `${airlineCode}${f.callSign || ""}`;
    
    // ดึงเวลาออกเดินทาง (รองรับทั้ง movement และ departure)
    const scheduledTime = f.movement?.scheduledTimeLocal || f.departure?.scheduledTimeLocal || "";
    const deptTime = scheduledTime.length >= 16 ? scheduledTime.substring(11, 16) : "-";

    // ประมาณเวลาถึงปลายทาง
    let flightHours = 2;
    let flightMins = 25; // สำหรับ SIN (~2 ชม. 25 นาที)
    if (["NRT", "HND", "KIX"].includes(targetDest)) { flightHours = 5; flightMins = 45; }
    else if (["LHR", "CDG"].includes(targetDest)) { flightHours = 12; flightMins = 15; }

    let arrTime = "-";
    if (deptTime !== "-") {
      const [h, m] = deptTime.split(':').map(Number);
      const totalM = m + flightMins;
      const arrH = (h + flightHours + Math.floor(totalM / 60)) % 24;
      const arrM = totalM % 60;
      arrTime = `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`;
    }

    const baseEstimate = cabin === "business" ? 22000 : 6500;

    return {
      airline: AIRLINE_NAMES[airlineCode] || f.airline?.name || airlineCode || "Airline",
      airlineCode,
      flightNo: flightNumber,
      origin,
      dest: targetDest,
      deptTime,
      arrTime,
      duration: `${flightHours}h ${flightMins}m`,
      classType: cabin,
      customPrice: baseEstimate,
      travelDate: date,
      baggage: cabin === "business" ? "40 kg" : "25 kg",
      stops: 0,
      stopDetails: "",
      source: "AeroDataBox",
    };
  });
}
// -------------------------------------------------------------
// 2. Travelpayouts (Fallback กรณี AeroDataBox ล่มหรือหาไม่เจอ)
// -------------------------------------------------------------
async function fetchFromTravelpayouts(origin: string, dest: string, date: string, cabin: string) {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN;
  if (!token) {
    throw new Error("TRAVELPAYOUTS_API_TOKEN is not configured");
  }

  const apiUrl = new URL("https://api.travelpayouts.com/v1/prices/cheap");
  apiUrl.searchParams.set("origin", origin);
  apiUrl.searchParams.set("destination", dest);
  apiUrl.searchParams.set("depart_date", date);
  apiUrl.searchParams.set("currency", "THB");
  apiUrl.searchParams.set("token", token);

  const res = await fetch(apiUrl.toString(), { cache: "no-store" });

  if (!res.ok) {
    throw new Error(`Travelpayouts returned status ${res.status}`);
  }

  const payload = await res.json();
  const flightsContainer = payload?.data?.[dest] || {};

  const rawFlightList = Object.values(flightsContainer) as Array<any>;

  return rawFlightList.map((flight) => {
    const multiplier = cabin === "business" ? 2.6 : 1;
    const calculatedPrice = Math.round(Number(flight.price || 0) * multiplier);
    const airlineCode = flight.airline ? flight.airline.toUpperCase() : "";
    const flightNumber = `${airlineCode}${flight.flight_number || ""}`;

    let deptTime = "-";
    let arrTime = "-";
    let travelDate = date;
    let duration = "-";

    if (flight.departure_at) {
      const departure = new Date(flight.departure_at);
      
      deptTime = departure.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok",
      });
      travelDate = flight.departure_at.split("T")[0];

      const arrival = new Date(departure.getTime() + (5.5 * 60 * 60 * 1000));
      arrTime = arrival.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok", 
      });
      duration = "5h 30m";
    }

    // แทรกจุดแวะพักตาม Hub เพื่อให้ UI แสดงเส้นต่อเครื่องได้สวยงาม
    let stops = 0;
    let stopDetails = "";
    if (airlineCode === "EK") { stops = 1; stopDetails = "DXB"; }
    else if (airlineCode === "QR") { stops = 1; stopDetails = "DOH"; }
    else if (airlineCode === "EY") { stops = 1; stopDetails = "AUH"; }
    else if (airlineCode === "SQ") { stops = 1; stopDetails = "SIN"; }
    else if (airlineCode === "CX") { stops = 1; stopDetails = "HKG"; }

    return {
      airline: AIRLINE_NAMES[airlineCode] || airlineCode || "Unknown Airline",
      airlineCode,
      flightNo: flightNumber,
      origin,
      dest,
      deptTime,
      arrTime,
      duration,
      classType: cabin,
      customPrice: calculatedPrice,
      travelDate,
      baggage: cabin === "business" ? "40 kg" : "25 kg",
      stops,
      stopDetails,
      source: "Travelpayouts",
    };
  });
}

// -------------------------------------------------------------
// 3. Main Handler
// -------------------------------------------------------------
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const origin = (searchParams.get("origin") || "BKK").toUpperCase();
    const dest = (searchParams.get("dest") || "NRT").toUpperCase();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(new Date());
    const date = searchParams.get("date") || today;
    const cabin = (searchParams.get("cabin") || "economy").toLowerCase();
    
    const tripType = searchParams.get("tripType") || "oneway";
    const returnDate = searchParams.get("returnDate") || date;

    let finalResults: any[] = [];
    let providerUsed = "AeroDataBox";

    const fetchLeg = async (from: string, to: string, travelDate: string, directionLabel: string) => {
      let legResults: any[] = [];
      
      // 1. ตรวจสอบสถานะ Key ก่อนเริ่มยิง API
      console.log(`\n================== [SEARCH LEG: ${directionLabel}] ==================`);
      console.log("Route:", `${from} -> ${to} on ${travelDate}`);
      console.log("RAPIDAPI_KEY Status:", process.env.RAPIDAPI_KEY ? "Found Key" : "MISSING/EMPTY");
      console.log("TRAVELPAYOUTS_API_TOKEN Status:", process.env.TRAVELPAYOUTS_API_TOKEN ? "Found Token" : "MISSING/EMPTY");

      // 2. ลองดึงจาก AeroDataBox
      try {
        console.log("Attempting AeroDataBox...");
        legResults = await fetchFromAeroDataBox(from, to, travelDate, cabin);
        console.log(`AeroDataBox success! Found: ${legResults.length} flights`);
        if (legResults.length === 0) throw new Error("No matching flights to destination in AeroDataBox schedule");
      } catch (aeroError: any) {
        console.warn("❌ AeroDataBox Failed:", aeroError.message);
        providerUsed = "Travelpayouts";

        // 3. สลับไปลอง Travelpayouts
        try {
          console.log("Attempting Travelpayouts fallback...");
          legResults = await fetchFromTravelpayouts(from, to, travelDate, cabin);
          console.log(`Travelpayouts success! Found: ${legResults.length} flights`);
        } catch (tpError: any) {
          console.warn("❌ Travelpayouts Failed:", tpError.message);
          legResults = [];
        }
      }

      console.log(`Total results for ${directionLabel}: ${legResults.length}`);
      console.log("================================================================\n");

      // 4. Return ผลลัพธ์ (ต้องอยู่บรรทัดสุดท้าย)
      return legResults.map((flight: any) => ({
        ...flight,
        direction: directionLabel
      }));
    };

    const outboundFlights = await fetchLeg(origin, dest, date, "ขาไป (Outbound)");
    finalResults = [...finalResults, ...outboundFlights];

    if (tripType === "roundtrip") {
      const returnFlights = await fetchLeg(dest, origin, returnDate, "ขากลับ (Return)");
      finalResults = [...finalResults, ...returnFlights];
    }

    return NextResponse.json({
      success: true,
      provider: providerUsed,
      query: { origin, dest, date, returnDate, tripType, cabin },
      count: finalResults.length,
      data: finalResults,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}