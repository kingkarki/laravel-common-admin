import { default_date_day_format } from 'config';
import dayjs from 'dayjs';

export { default_date_day_format };

function parseInput(dateInput: string | number | Date | null | undefined) {
    if (dateInput === null || dateInput === undefined || dateInput === '') return null;
    const raw = typeof dateInput === 'string' ? dateInput.replace(' ', 'T') : dateInput;
    const d = dayjs(raw);
    return d.isValid() ? d : null;
}

/** Single calendar day for tables, labels, etc. */
export function formatDisplayDate(dateInput: string | number | Date | null | undefined): string {
    const d = parseInput(dateInput);
    if (!d) return !dateInput && dateInput !== 0 ? '-' : 'Invalid date';
    return d.format(default_date_day_format);
}

/** Date and time (24h) */
export function formatDisplayDateTime(dateInput: string | number | Date | null | undefined): string {
    const d = parseInput(dateInput);
    if (!d) return !dateInput && dateInput !== 0 ? '-' : 'Invalid date';
    return `${d.format(default_date_day_format)} ${d.format('HH:mm')}`;
}

/** Date and time with seconds */
export function formatDisplayDateTimeSeconds(dateInput: string | number | Date | null | undefined): string {
    const d = parseInput(dateInput);
    if (!d) return !dateInput && dateInput !== 0 ? '-' : 'Invalid date';
    return `${d.format(default_date_day_format)} ${d.format('HH:mm:ss')}`;
}

/**
 * Legacy: datetime for tables (e.g. admin log). Prefer `formatDisplayDateTime`.
 * @returns '-' when empty; 'Invalid date' when unparsable
 */
export function formatDate(dateString: string) {
    if (!dateString) return '-';
    return formatDisplayDateTime(dateString);
}

export function formatLastLogin(dateString: string | null, emptyLabel = '-'): string {
    if (!dateString) return emptyLabel;
    return formatDisplayDateTime(dateString);
}

/** Date + 12-hour clock */
export function formatToAMPM(dateTime: string) {
    const d = parseInput(dateTime);
    if (!d) return 'Invalid date';
    return `${d.format(default_date_day_format)} ${d.format('h:mm A')}`;
}
