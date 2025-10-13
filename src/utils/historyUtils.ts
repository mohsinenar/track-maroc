import {apiClient} from '@/services/apiClient';
import {authService} from '@/services/authService';
import {format} from 'date-fns';

export async function fetchHistoryUtil(car: { id: string | number }, date: string) {
  let yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const token = await authService.getToken();
  if (!token) throw new Error('Authentication required');
  const params = {
    device_id: car.id,
    from_date: format(yesterday, 'yyyy-MM-dd'),
    from_time: '00:00',
    to_date: date,
    to_time: '23:59',
    snap_to_road: false,
    lang: 'fr',
    user_api_hash: token
  };
  return apiClient.get('/get_history', { params });
}
export function _computeFuel(historyData: any,attribute:string) {
    if (!historyData?.items?.length) return 0;
    const first_array = () => {
        for (const item of historyData.items[0].items) {
            if (item.other_arr && item.other_arr.length) {
                return item.other_arr;
            }
        }
        return [];
    };
    const last_array = () => {
        for (const item of historyData.items[historyData.items.length - 1].items) {
            if (item.other_arr && item.other_arr.length) {
                return item.other_arr;
            }
        }
        return [];
    };
    const first_array_result = first_array();
    const last_array_result = last_array();
    console.log(first_array_result, last_array_result);
    const getFuel = function (arr: string[]): number {
        for (const item of arr) {
            if (item.split(":")[0] === attribute) {
                return Number(item.split(":")[1]);
            }
        }
        return 0;
    };
    const fuelDifference = getFuel(last_array_result) - getFuel(first_array_result);
    console.log('Fuel difference:', fuelDifference);
    return Math.round(fuelDifference * 0.1);
}

export function computeFuel(historyData: any) {
  if (!historyData?.items?.length) return 0;
  const io_107 = _computeFuel(historyData,'io107');
  if(io_107!==0) return io_107;
    return _computeFuel(historyData, 'io83');
}
