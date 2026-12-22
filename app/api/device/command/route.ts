import { NextRequest, NextResponse } from "next/server";
import { sendCommand } from "@/lib/serial";



export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    const allowed = [
      "led1",
      "led2",
      "led3",
      "led4",
      "buzzer"
    ];

    const command: Record<string, boolean> = {};

    for (const key of allowed) {
      if (typeof data[key] === "boolean") {
        command[key] = data[key];
      }
    }

    if (Object.keys(command).length === 0) {
      return NextResponse.json(
        { error: "Invalid command" },
        { status: 400 }
      );
    }

    await sendCommand(command);

    return NextResponse.json({
      success: true,
      message: "UART command sent",
      command
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { success: false, error: "UART communication failed" },
      { status: 503 }
    );
  }
}
