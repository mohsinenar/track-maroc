import {format} from 'date-fns';
import {fr} from 'date-fns/locale';

/**
 * Format a date string to a human-readable format
 * @param dateString - The date string to format
 * @returns The formatted date string or null if the input is invalid
 */
export function formatTime(dateString: string | null | undefined): string | null {
    if (!dateString) return null;
    try {
        const date = new Date(dateString);
        return format(date, 'dd MMMM yyyy à HH:mm:ss', {locale: fr});
    } catch (error) {
        console.error('Error formatting date:', error);
        return null;
    }
}