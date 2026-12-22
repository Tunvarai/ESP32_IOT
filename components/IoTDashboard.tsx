"use client";

import { useEffect, useState } from "react";

export default function IoTDashboard() {
  const [leds, setLeds] = useState([
    false, false, false, false
  ]);

  const [buzzer, setBuzzer] = useState(false);

  const [sensor, setSensor] = useState<any>(null);

  async function sendCommand(
    key: string,
    value: boolean
  ) {
    const response = await fetch(
      "/api/device/command",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          [key]: value
        })
      }
    );

    if (!response.ok) {
      throw new Error("UART command failed");
    }
  }

  async function toggleLED(index: number) {
    const next = !leds[index];

    try {
      await sendCommand(`led${index + 1}`, next);

      setLeds(old =>
        old.map((v, i) => i === index ? next : v)
      );
    } catch (error) {
      alert("ไม่สามารถเชื่อมต่อ ESP32 ได้");
    }
  }

  async function toggleBuzzer() {
    const next = !buzzer;

    try {
      await sendCommand("buzzer", next);
      setBuzzer(next);
    } catch {
      alert("UART Communication Error");
    }
  }

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/telemetry", {
          cache: "no-store"
        });

        const result = await res.json();

        if (result.data) {
          setSensor(result.data);
        }
      } catch (error) {
        console.error(error);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 p-8">

      <h1 className="text-3xl font-bold mb-6">
        ESP32 UART IoT Dashboard
      </h1>

      <div className="grid grid-cols-2 gap-4">

        {leds.map((state, index) => (
          <button
            key={index}
            onClick={() => toggleLED(index)}
            className="bg-white p-6 rounded-xl shadow"
          >
            LED {index + 1}

            <div className="text-2xl font-bold">
              {state ? "ON" : "OFF"}
            </div>
          </button>
        ))}

      </div>

      <div className="bg-white p-6 rounded-xl mt-6">
        <h2 className="font-bold">Buzzer</h2>

        <button
          onClick={toggleBuzzer}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-3"
        >
          {buzzer ? "Turn OFF" : "Turn ON"}
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl mt-6">
        <h2 className="font-bold mb-4">
          Sensor Monitoring
        </h2>

        <p>
          LDR: {sensor?.ldr ?? "--"}
        </p>

        <p>
          Switch 1: {sensor?.switch1 ? "ON" : "OFF"}
        </p>

        <p>
          Switch 2: {sensor?.switch2 ? "ON" : "OFF"}
        </p>
      </div>

    </main>
  );
}
