import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST: สร้างคำสั่งจองใหม่และสร้างรหัสอัตโนมัติ (เช่น MJ-2026-001)
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // นับจำนวนเพื่อสร้างรหัส Booking Ref ถัดไป
    const count = await prisma.booking.count();
    const bookingRef = `MJ-2026-${String(count + 1).padStart(3, "0")}`;

    const newBooking = await prisma.booking.create({
      data: {
        bookingRef,
        clientName: body.clientName,
        clientEmail: body.clientEmail,
        clientPhone: body.clientPhone,
        notes: body.notes || "",
        itemName: body.itemName,
        amount: parseFloat(body.amount),
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true, booking: newBooking });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// GET: ค้นหาคำสั่งจองเดี่ยวด้วย Booking Ref หรือดึงทั้งหมด (สำหรับหน้า Admin)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ref = searchParams.get("ref");

    if (!ref) {
      // ดึงรายการทั้งหมดเรียงจากใหม่สุดไปเก่าสุด
      const allBookings = await prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, data: allBookings });
    }

    // ดึงเฉพาะรายการที่ตรงกับรหัสอ้างอิง
    const booking = await prisma.booking.findUnique({
      where: { bookingRef: ref },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PATCH: บันทึกการลงนามดิจิทัล (E-Signature) และปรับสถานะเป็น CONFIRMED
export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    if (!body.bookingRef) {
      return NextResponse.json(
        { success: false, message: "Missing bookingRef" },
        { status: 400 }
      );
    }

    const updatedBooking = await prisma.booking.update({
      where: { bookingRef: body.bookingRef },
      data: {
        isSigned: true,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({ success: true, data: updatedBooking });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}