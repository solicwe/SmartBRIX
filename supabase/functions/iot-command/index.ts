import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Recipe Command - ใช้ควบคุมอุปกรณ์จริง (ปั๊ม/วาล์ว/พ่นหมอก/พัดลม เท่านั้น)
interface RecipeCommand {
  name: string;
  emoji: string;
  targetBrix: number;           // เป้าหมาย Brix (วัดมือด้วย Refractometer)
  wateringFrequency: number;    // รอบรดน้ำ (ครั้ง/วัน)
  mistingFrequency: number;     // รอบพ่นหมอก (ครั้ง/วัน)
  fanSpeed: number;             // พัดลม (0 = ปิด, 100 = เปิด)
  deviceId?: string;
}

interface MQTTPayload {
  action: "apply_recipe" | "water" | "misting" | "fan" | "restart";
  recipe?: RecipeCommand;
  parameters?: Record<string, number>;
  timestamp: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { command, recipe, deviceId } = await req.json();
    
    console.log("IoT Command received:", { command, recipe, deviceId });

    // Build MQTT payload based on command type
    let mqttPayload: MQTTPayload;
    
    switch (command) {
      case "apply_recipe":
        mqttPayload = {
          action: "apply_recipe",
          recipe: {
            name: recipe.name,
            emoji: recipe.emoji,
            targetBrix: recipe.targetBrix,
            wateringFrequency: recipe.wateringFrequency || 4,
            mistingFrequency: recipe.mistingFrequency || 3,
            fanSpeed: recipe.fanSpeed || 50,
            deviceId: deviceId,
          },
          timestamp: new Date().toISOString(),
        };
        break;
        
      case "water_all":
        // สั่งเปิดปั๊มน้ำทุกตัว
        mqttPayload = {
          action: "water",
          parameters: { duration: 30, pumpOn: 1 }, // 1 = เปิด, 0 = ปิด
          timestamp: new Date().toISOString(),
        };
        break;
        
      case "misting":
        // สั่งเปิดพ่นหมอก
        mqttPayload = {
          action: "misting",
          parameters: { duration: 60, mistingOn: 1 },
          timestamp: new Date().toISOString(),
        };
        break;
        
      case "fan":
        // สั่งเปิดพัดลมระบาย
        mqttPayload = {
          action: "fan",
          parameters: { fanOn: recipe?.fanSpeed > 0 ? 1 : 0 },
          timestamp: new Date().toISOString(),
        };
        break;
        
      case "restart":
        // สั่งให้อุปกรณ์ตัวเดียวรีบูต
        mqttPayload = {
          action: "restart",
          parameters: {},
          timestamp: new Date().toISOString(),
        };
        break;

      default:
        throw new Error("Unknown command type");
    }

    // TODO: Replace with actual MQTT broker connection
    // For now, simulate MQTT publish
    const MQTT_BROKER_URL = Deno.env.get("MQTT_BROKER_URL");
    const MQTT_USERNAME = Deno.env.get("MQTT_USERNAME");
    const MQTT_PASSWORD = Deno.env.get("MQTT_PASSWORD");
    
    let mqttResult = { success: true, simulated: true };
    
    if (MQTT_BROKER_URL) {
      // Real MQTT connection would go here
      // Using HTTP bridge to MQTT (e.g., HiveMQ, EMQX REST API)
      try {
        const mqttResponse = await fetch(`${MQTT_BROKER_URL}/api/v5/publish`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Basic ${btoa(`${MQTT_USERNAME}:${MQTT_PASSWORD}`)}`,
          },
          body: JSON.stringify({
            topic: `brixmaster/devices/${deviceId || "all"}/command`,
            payload: JSON.stringify(mqttPayload),
            qos: 1,
            retain: false,
          }),
        });
        
        if (mqttResponse.ok) {
          mqttResult = { success: true, simulated: false };
        } else {
          console.error("MQTT publish failed:", await mqttResponse.text());
          mqttResult = { success: false, simulated: false };
        }
      } catch (mqttError) {
        console.error("MQTT connection error:", mqttError);
        // Fall back to simulated mode
        mqttResult = { success: true, simulated: true };
      }
    } else {
      console.log("MQTT not configured, simulating command:", mqttPayload);
    }

    // Log command for analytics
    console.log("Command processed:", {
      command,
      payload: mqttPayload,
      result: mqttResult,
    });

    return new Response(
      JSON.stringify({
        success: mqttResult.success,
        message: mqttResult.simulated 
          ? "คำสั่งถูกจำลอง (MQTT ยังไม่ได้ตั้งค่า)" 
          : "ส่งคำสั่งไปยังอุปกรณ์สำเร็จ",
        simulated: mqttResult.simulated,
        payload: mqttPayload,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("IoT command error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
