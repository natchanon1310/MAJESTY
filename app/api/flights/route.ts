import { NextResponse } from 'next/server';

const AIRLINE_NAMES: { [key: string]: string } = {
  // สายการบินหลักและในประเทศ (Domestic & Thai Carriers)
  "TG": "Thai Airways",
  "WE": "Thai Smile",
  "PG": "Bangkok Airways",
  "FD": "Thai AirAsia",
  "XJ": "Thai AirAsia X",
  "DD": "Nok Air",
  "SL": "Thai Lion Air",
  "VZ": "Thai Vietjet Air",

  // เอเชียตะวันออก (ญี่ปุ่น / เกาหลีใต้ / ไต้หวัน / ฮ่องกง / จีน)
  "JL": "Japan Airlines",
  "NH": "All Nippon Airways (ANA)",
  "MM": "Peach Aviation",
  "ZG": "ZIPAIR",
  "KE": "Korean Air",
  "OZ": "Asiana Airlines",
  "7C": "Jeju Air",
  "TW": "T'way Air",
  "LJ": "Jin Air",
  "CX": "Cathay Pacific",
  "UO": "Hong Kong Express",
  "HX": "Hong Kong Airlines",
  "BR": "EVA Air",
  "CI": "China Airlines",
  "JX": "STARLUX Airlines",
  "CA": "Air China",
  "CZ": "China Southern Airlines",
  "MU": "China Eastern Airlines",
  "MF": "XiamenAir",
  "FM": "Shanghai Airlines",
  "ZH": "Shenzhen Airlines",
  "HU": "Hainan Airlines",
  "3U": "Sichuan Airlines",
  "9C": "Spring Airlines",
  "HO": "Juneyao Airlines",

  // เอเชียตะวันออกเฉียงใต้ (Southeast Asia)
  "SQ": "Singapore Airlines",
  "TR": "Scoot",
  "MH": "Malaysia Airlines",
  "AK": "AirAsia (Malaysia)",
  "D7": "AirAsia X",
  "OD": "Batik Air Malaysia",
  "VN": "Vietnam Airlines",
  "VJ": "Vietjet Air",
  "GA": "Garuda Indonesia",
  "QG": "Citilink",
  "PR": "Philippine Airlines",
  "5J": "Cebu Pacific",
  "UB": "Myanmar National Airlines",
  "8M": "Myanmar Airways International",
  "K6": "Cambodia Angkor Air",
  "QV": "Lao Airlines",

  // เอเชียใต้ (South Asia)
  "AI": "Air India",
  "UK": "Vistara",
  "6E": "IndiGo",
  "UL": "SriLankan Airlines",
  "BG": "Biman Bangladesh Airlines",

  // ตะวันออกกลาง (Middle East)
  "EK": "Emirates",
  "QR": "Qatar Airways",
  "EY": "Etihad Airways",
  "GF": "Gulf Air",
  "WY": "Oman Air",
  "SV": "Saudia",
  "KU": "Kuwait Airways",
  "FZ": "flydubai",
  "G9": "Air Arabia",

  // ยุโรป (Europe)
  "LH": "Lufthansa",
  "LX": "Swiss International Air Lines",
  "OS": "Austrian Airlines",
  "AF": "Air France",
  "KL": "KLM Royal Dutch Airlines",
  "BA": "British Airways",
  "AY": "Finnair",
  "TK": "Turkish Airlines",
  "SU": "Aeroflot",

  // ออสเตรเลียและแปซิฟิก (Oceania)
  "QF": "Qantas",
  "JQ": "Jetstar Airways",

  // อเมริกาเหนือ (North America)
  "AC": "Air Canada",
  "UA": "United Airlines",
  "DL": "Delta Air Lines",
};

// -------------------------------------------------------------
// 1. AeroDataBox: ดึงเที่ยวบินขาออกทั้งหมดในวันนั้นตามเวลาจริง
// -------------------------------------------------------------
async function fetchFromAeroDataBox(origin: string, dest: string, date: string, cabin: string) {
  const rapidApiKey = process.env.RAPIDAPI_KEY;
  if (!rapidApiKey) {
    throw new Error("RAPIDAPI_KEY is not configured");
  }

  const fromLocal = `${date}T00:00`;
  const toLocal = `${date}T23:59`;
  const url = `https://aerodatabox.p.rapidapi.com/flights/airports/iata/\({origin}/\){fromLocal}/${toLocal}?direction=Departure&withCancelled=false`;

  const res = await fetch(url, {
    headers: {
      'x-rapidapi-host': 'aerodatabox.p.rapidapi.com',
      'x-rapidapi-key': rapidApiKey,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`AeroDataBox returned status ${res.status}`);
  }

  const payload = await res.json();
  const departures = payload?.departures || [];

  // กรองเฉพาะไฟลต์ที่บินไปปลายทางที่ผู้ใช้ระบุ
  const matched = departures.filter(
    (f: any) => f.movement?.airport?.iata?.toUpperCase() === dest
  );

  return matched.map((f: any) => {
    const airlineCode = f.airline?.iata?.toUpperCase() || "";
    const flightNumber = f.number || `\({airlineCode}\){f.callSign || ""}`;

    let deptTime = "-";
    if (f.movement?.scheduledTimeLocal) {
      deptTime = f.movement.scheduledTimeLocal.substring(11, 16);
    }

    // ราคาประมาณการเนื่องจาก AeroDataBox เป็น FIDS ให้เฉพาะตารางบิน
    const baseEstimate = cabin === "business" ? 38000 : 14500;

    return {
      airline: AIRLINE_NAMES[airlineCode] || f.airline?.name || airlineCode || "Unknown Airline",
      airlineCode,
      flightNo: flightNumber,
      origin,
      dest,
      deptTime,
      arrTime: "-",
      duration: "Direct",
      classType: cabin,
      customPrice: baseEstimate,
      travelDate: date,
      baggage: "25 kg",
      source: "AeroDataBox",
    };
  });
}

// -------------------------------------------------------------
// 2. Travelpayouts: ดึงเที่ยวบินราคาประหยัด (Fallback)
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

  const res = await fetch(apiUrl.toString(), {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Travelpayouts returned status ${res.status}`);
  }

  const payload = await res.json();
  const flightsContainer = payload?.data?.[dest] || {};

  const rawFlightList = Object.values(flightsContainer) as Array<{
    price: number;
    airline: string;
    flight_number: string | number;
    departure_at?: string;
  }>;

  return rawFlightList.map((flight) => {
    const multiplier = cabin === "business" ? 2.6 : 1;
    const calculatedPrice = Math.round(Number(flight.price || 0) * multiplier);
    const airlineCode = flight.airline ? flight.airline.toUpperCase() : "";
    const flightNumber = `\({airlineCode}\){flight.flight_number || ""}`;

    let deptTime = "-";
    let travelDate = date;

    if (flight.departure_at) {
      const departure = new Date(flight.departure_at);
      deptTime = departure.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok",
      });
      travelDate = flight.departure_at.split("T")[0];
    }

    return {
      airline: AIRLINE_NAMES[airlineCode] || airlineCode || "Unknown Airline",
      airlineCode,
      flightNo: flightNumber,
      origin,
      dest,
      deptTime,
      arrTime: "-",
      duration: "-",
      classType: cabin,
      customPrice: calculatedPrice,
      travelDate,
      baggage: "25 kg",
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

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
    }).format(new Date());

    const date = searchParams.get("date") || today;
    const cabin = (searchParams.get("cabin") || "economy").toLowerCase();

    let results: any[] = [];
    let providerUsed = "AeroDataBox";

    // 1. ลองดึงจาก AeroDataBox เพื่อดูรอบบินทั้งหมดในวันนั้น
    try {
      results = await fetchFromAeroDataBox(origin, dest, date, cabin);

      // ถ้าในวันนั้นไม่มีไฟลต์ตรง ให้สลับไปลอง Fallback
      if (results.length === 0) {
        throw new Error("No direct departures found in AeroDataBox");
      }
    } catch (aeroError: any) {
      console.warn(`[AeroDataBox Error / Quota Exceeded]: ${aeroError.message}. Switching to Travelpayouts...`);
      providerUsed = "Travelpayouts";

      // 2. สลับไปใช้ Travelpayouts ทันที
      results = await fetchFromTravelpayouts(origin, dest, date, cabin);
    }

    return NextResponse.json({
      success: true,
      provider: providerUsed,
      query: {
        origin,
        dest,
        date,
        cabin,
      },
      count: results.length,
      data: results,
    });
  } catch (error: unknown) {
    console.error("Flight API Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}