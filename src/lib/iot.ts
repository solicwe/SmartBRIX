import { supabase } from '@/integrations/supabase/client';

export type IotCommand = 'water_all' | 'misting' | 'fan' | 'apply_recipe' | 'restart';

export interface IotResult {
  // True when the server has no MQTT broker set and only logged the command.
  simulated: boolean;
}

// Send one command to the farm controller through the iot-command function.
// If the function cannot be reached (offline, not deployed, old version) the
// command is kept on this device only and reported as simulated, so the demo
// never stops on a network error. No hardware is touched in that case.
export const sendIotCommand = async (
  command: IotCommand,
  deviceId: string,
  recipe?: Record<string, unknown>,
): Promise<IotResult> => {
  const { data, error } = await supabase.functions.invoke('iot-command', {
    body: { command, deviceId, recipe: command === 'fan' ? { fanSpeed: 100 } : recipe },
  });
  if (error) {
    console.warn('iot-command unavailable, using simulated mode:', error.message);
    return { simulated: true };
  }
  return { simulated: Boolean(data?.simulated) };
};

export const COMMAND_LABEL: Record<IotCommand, string> = {
  water_all: 'รดน้ำ',
  misting: 'พ่นหมอก',
  fan: 'เปิดพัดลม',
  apply_recipe: 'ส่งสูตรไปที่กล่องควบคุม',
  restart: 'รีสตาร์ทอุปกรณ์',
};
