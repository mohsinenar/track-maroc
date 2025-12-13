import {apiClient} from '@/services/apiClient';
import {authService} from '@/services/authService';
import {format} from 'date-fns';

export async function fetchHistoryUtil(args) {
  const token = await authService.getToken();
  console.trace(fetchHistoryUtil)
    if (!token) throw new Error('Authentification requise');
  const params = {
    device_id: args.car.id,
    from_date: args.from_date,
    from_time: args.from_time,
    to_date: args.to_date,
    to_time: args.to_time,
    snap_to_road: false,
    lang: 'fr',
    user_api_hash: token
  };
  return apiClient.get('/get_history', { params });
}

const getFuel = function (arr: string[],attribute:string): number {
    for (const item of arr) {
        if (item.split(":")[0] === attribute) {
            return Number(item.split(":")[1]);
        }
    }
    return 0;
};


export function _computeFuel(historyData: any,attribute:string) {
    if (!historyData?.items?.length) return 0;
    let all_values = []
    for (const item of historyData.items) {
        for (let i of item.items) {
            if (i.other_arr) {
                const value = getFuel(i.other_arr,attribute);
                if (value > 0) {
                    all_values.push(value);
                }
            }
        }
    }
    console.trace("last fuel values", all_values[0], all_values[all_values.length - 1],all_values);
    const consumed = all_values[all_values.length - 1] - all_values[0]
    return  Math.round(consumed * 0.1 || 0);
}

export function computeFuel(historyData: any) {
  if (!historyData?.items?.length) return 0;
    const io83 = _computeFuel(historyData,'io83');
    console.log('io83', io83);
    return io83 || _computeFuel(historyData, 'io107');
}
