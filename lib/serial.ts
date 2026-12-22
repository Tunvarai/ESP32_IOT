
import { SerialPort } from "serialport";
import { connectDB } from "./mongodb";
import Telemetry from "@/models/Telemetry";

const portPath = process.env.SERIAL_PORT || "COM3";
const baudRate = Number(process.env.SERIAL_BAUD || 115200);

let port: SerialPort | null = null;
let buffer = "";

export function startSerial() {
  if (port?.isOpen) return port;

  port = new SerialPort({
    path: portPath,
    baudRate,
    autoOpen: true
  });

  port.on("open", () => {
    console.log("ESP32 UART Connected:", portPath);
  });

  port.on("data", async (chunk: Buffer) => {
    buffer += chunk.toString("utf8");

    let index;

    while ((index = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);

      if (!line) continue;

      try {
        const data = JSON.parse(line);

        if (data.type === "telemetry") {
          await connectDB();

          await Telemetry.create({
            deviceId: data.deviceId,
            ldr: data.ldr,
            switch1: data.switch1,
            switch2: data.switch2,
            leds: data.leds,
            buzzer: data.buzzer
          });
        }
      } catch (error) {
        console.error("UART Data Error:", error);
      }
    }
  });

  port.on("error", error => {
    console.error("UART Error:", error.message);
  });

  port.on("close", () => {
    console.log("ESP32 UART Disconnected");
  });

  return port;
}

export function sendCommand(data: object): Promise<void> {
  return new Promise((resolve, reject) => {
    const serial = startSerial();

    if (!serial.isOpen) {
      reject(new Error("Serial port is not open"));
      return;
    }

    serial.write(JSON.stringify({
      type: "command",
      ...data
    }) + "\n", error => {
      if (error) {
        reject(error);
        return;
      }

      serial.drain(drainError => {
        if (drainError) reject(drainError);
        else resolve();
      });
    });
  });
}
