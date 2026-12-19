import { supabase } from '@/integrations/supabase/client';

export type IotCommand = 'water_all' | 'misting' | 'fan' | 'apply_recipe' | 'restart';

export interface IotResult {
  // True when the server has no MQTT broker set and only logged the command.
  simulated: boolean;
}

// Send one command to the farm controller through the iot-command function.
export const sendIotCommand = async (
  command: IotCommand,
  deviceId: string,
  recipe?: Record<string, unknown>,
): Promise<IotResult> => {
  const { data, error } = await supabase.functions.invoke('iot-command', {
    body: { command, deviceId, recipe: command === 'fan' ? { fanSpeed: 100 } : recipe },
  });
  if (error) throw error;
  return { simulated: Boolean(data?.simulated) };
};

export const COMMAND_LABEL: Record<IotCommand, string> = {
  water_all: 'รดน้ำ',
  misting: 'พ่นหมอก',
  fan: 'เปิดพัดลม',
  apply_recipe: 'ส่งสูตรไปที่กล่องควบคุม',
  restart: 'รีสตาร์ทอุปกรณ์',
};
