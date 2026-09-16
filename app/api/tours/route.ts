import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: ดึงรายการแพ็กเกจทัวร์ทั้งหมดจากฐานข้อมูล
export async function GET() {
  try {
    const tours = await prisma.tour.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: tours,
    });
  } catch (error: any) {
    console.error("GET TOURS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      {
        status: 500,
      }
    );
  }
}

// POST: เพิ่มแพ็กเกจทัวร์ใหม่ลงฐานข้อมูล
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.title || body.price === undefined) {
      return NextResponse.json(
        {
          success: false,
          message: "Title and Price are required",
        },
        {
          status: 400,
        }
      );
    }

    const newTour = await prisma.tour.create({
      data: {
        title: String(body.title).trim(),

        route:
          String(body.route || "").trim() ||
          "Curated Travel Program",

        desc:
          String(body.desc || "").trim() ||
          "Exclusive itinerary by Majesty Travel and Tour",

        price: Number(body.price),

        imageUrl:
          body.imageUrl
            ? String(body.imageUrl).trim()
            : null,

        category:
          body.category
            ? String(body.category).trim()
            : null,

        highlightTag:
          body.highlightTag
            ? String(body.highlightTag).trim()
            : null,

        itinerary:
          body.itinerary || null,
      },
    });

    return NextResponse.json({
      success: true,
      data: newTour,
    });
  } catch (error: any) {
    console.error("POST TOURS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE: ลบแพ็กเกจทัวร์ออกจากฐานข้อมูลตาม id
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Tour ID is required",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.tour.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Tour deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE TOUR ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      {
        status: 500,
      }
    );
  }
}