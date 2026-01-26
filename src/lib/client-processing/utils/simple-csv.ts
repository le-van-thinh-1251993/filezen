export function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuote = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (i + 1 < line.length && line[i + 1] === '"') {
                // Escaped quote
                current += '"';
                i++;
            } else {
                inQuote = !inQuote;
            }
        } else if (char === ',' && !inQuote) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

export function parseCSV(text: string): Record<string, string>[] {
    const lines = text.split(/\r?\n/);
    const data: Record<string, string>[] = [];
    let headers: string[] = [];

    // Find headers (first non-empty line)
    let headerIndex = -1;
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim()) {
            headers = parseCSVLine(lines[i]).map(h => h.trim());
            headerIndex = i;
            break;
        }
    }

    if (headerIndex === -1) return [];

    // Parse rows
    for (let i = headerIndex + 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        const values = parseCSVLine(line);
        const row: Record<string, string> = {};

        // Map values to headers
        for (let j = 0; j < headers.length; j++) {
            if (j < values.length) {
                row[headers[j]] = values[j];
            }
        }
        data.push(row);
    }

    return data;
}

// Mimic PapaParse interface partially
const SimpleCSV = {
    parse: (text: string, config: { header?: boolean, skipEmptyLines?: boolean, complete?: (results: { data: any[] }) => void, error?: (err: any) => void }) => {
        try {
            const data = parseCSV(text);
            if (config.complete) {
                config.complete({ data });
            }
        } catch (e) {
            if (config.error) {
                config.error(e);
            }
        }
    }
};

export default SimpleCSV;

