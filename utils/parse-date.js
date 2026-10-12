export function parseDate(dateStr, format) {
    const formatParts = format.split(/[^A-Za-z0-9]+/);
    const dateParts = dateStr.split(/[^A-Za-z0-9]+/);

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthsShort = months.map(month => month.slice(0, 3));

    let day, month, year;

    formatParts.forEach((part, index) => {
        switch (part) {
            case 'YYYY':
                year = parseInt(dateParts[index], 10);
                break;
            case 'YY':
                year = parseInt('20' + dateParts[index], 10);
                break;
            case 'MM':
                month = parseInt(dateParts[index], 10) - 1;
                break;
            case 'MMM':
                month = monthsShort.indexOf(dateParts[index]);
                break;
            case 'MMMM':
                month = months.indexOf(dateParts[index]);
                break;
            case 'DD':
            case 'D':
            case 'Do': // Ordinal day, e.g. 1st, 2nd, 3rd, or 11th.
                day = parseInt(dateParts[index], 10);
                break;
            default:
                return false;
        }
    });

    // Calendar inference is heuristic: reserve years below 1700 for dates
    // that may already be Persian, rather than converting them again.
    if (year < 1700) return null;

    return new Date(year, month, day);
}
