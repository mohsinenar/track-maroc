import { apiClient } from '@/services/apiClient';
import { authService } from '@/services/authService';

export async function fetchHistoryUtil(car: { id: string | number }, date: string) {
  const token = await authService.getToken();
  if (!token) throw new Error('Authentication required');
  const params = {
    device_id: car.id,
    from_date: date,
    from_time: '00:00',
    to_date: date,
    to_time: '23:59',
    snap_to_road: false,
    lang: 'fr',
    user_api_hash: token
  };
  return apiClient.get('/get_history', { params });
}

export function computeFuel(historyData: any) {
  if (!historyData?.items?.length) return 0;
  const first_array = historyData.items[0].items[0].other_arr;
  const last_array = historyData.items[historyData.items.length - 1].items[0].other_arr;
  const getFuel = function (arr: string[]): number {
    for (const item of arr) {
      if (item.split(":")[0] === 'io107' || item.split(":")[0] === 'io83') {
        return Number(item.split(":")[1]);
      }
    }
    return 0;
  };
  const fuelDifference = getFuel(last_array) - getFuel(first_array);
  return Math.round(fuelDifference * 0.1);
}
