
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Telemetry from "@/models/Telemetry";

export async function GET() {
  try {
    await connectDB();

    const data = await Telemetry.findOne({
      deviceId: "ESP32_001"
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data
    });

  } catch (error) {
    console.error("TELEMETRY API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Unknown error"
      },
      { status: 500 }
    );
  }
}
