// Version comparisons for tests. Prefer these to hand-maintained lists such as
// ['0.3.51','0.3.52',...].includes(version), which break at every release.

export function compareVersions(a, b) {
    const left = String(a).split(".").map(Number);
    const right = String(b).split(".").map(Number);
    for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
        const difference = (left[index] || 0) - (right[index] || 0);
        if (difference !== 0) return Math.sign(difference);
    }
    return 0;
}

export const versionAtLeast = (version, minimum) => compareVersions(version, minimum) >= 0;

export const versionBetween = (version, minimum, maximum) =>
    compareVersions(version, minimum) >= 0 && compareVersions(version, maximum) <= 0;
