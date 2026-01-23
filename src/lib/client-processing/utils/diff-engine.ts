// Simple implementation of Myers' diff algorithm
// Based on common open source implementations

export interface Change {
    value: string;
    count?: number;
    added?: boolean;
    removed?: boolean;
}

export function diffLines(oldText: string, newText: string): Change[] {
    const oldLines = oldText.split('\n');
    const newLines = newText.split('\n');

    // Clean slightly (not doing full tokenization for simplicity)
    // Just strict line comparison

    const matrix = lcs(oldLines, newLines);
    const result: Change[] = [];

    let i = oldLines.length;
    let j = newLines.length;

    const path: { type: 'add' | 'remove' | 'same', text: string }[] = [];

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
            path.push({ type: 'same', text: oldLines[i - 1] });
            i--;
            j--;
        } else if (j > 0 && (i === 0 || matrix[i][j - 1] >= matrix[i - 1][j])) {
            path.push({ type: 'add', text: newLines[j - 1] });
            j--;
        } else {
            path.push({ type: 'remove', text: oldLines[i - 1] });
            i--;
        }
    }

    path.reverse();

    // Group consecutive changes
    let current: Change | null = null;

    for (const p of path) {
        const type = p.type;
        const value = p.text + '\n';

        if (type === 'same') {
            if (current && !current.added && !current.removed) {
                current.value += value;
                current.count = (current.count || 0) + 1;
            } else {
                if (current) result.push(current);
                current = { value, count: 1 };
            }
        } else if (type === 'add') {
            if (current && current.added) {
                current.value += value;
                current.count = (current.count || 0) + 1;
            } else {
                if (current) result.push(current);
                current = { value, count: 1, added: true };
            }
        } else if (type === 'remove') {
            if (current && current.removed) {
                current.value += value;
                current.count = (current.count || 0) + 1;
            } else {
                if (current) result.push(current);
                current = { value, count: 1, removed: true };
            }
        }
    }

    if (current) result.push(current);

    return result;
}

function lcs(a: string[], b: string[]) {
    const m = a.length;
    const n = b.length;
    const C = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (a[i - 1] === b[j - 1]) {
                C[i][j] = C[i - 1][j - 1] + 1;
            } else {
                C[i][j] = Math.max(C[i][j - 1], C[i - 1][j]);
            }
        }
    }
    return C;
}
