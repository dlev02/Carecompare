#!/usr/bin/env node
/**
 * Deterministic checker for Apple's official U.S. AppleCare+ model table and
 * AppleCare One plan prices.
 *
 * Fetches https://www.apple.com/applecare/ and Apple's public pricing JSON
 * (https://www.apple.com/us/shop/mcm/product-price?parts=...), then compares
 * the live table against docs/applecare-snapshot.json.
 *
 * Exit codes:
 *   0 — live table matches snapshot (NO_CHANGES) or snapshot written (--write-snapshot)
 *   1 — network or parse error (HTML structure may have changed)
 *   2 — changes detected compared to docs/applecare-snapshot.json (CHANGES_DETECTED)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT_PATH = path.join(ROOT, 'docs', 'applecare-snapshot.json');
const APPLECARE_URL = 'https://www.apple.com/applecare/';
const PRICE_API_URL = 'https://www.apple.com/us/shop/mcm/product-price';

const HTML_ENTITIES = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
    '&nbsp;': ' ',
    '&#160;': ' ',
    '&#xa0;': ' ',
    '&#x2011;': '-',
    '&#8209;': '-',
    '&mdash;': '—',
    '&ndash;': '–',
};

function decodeHtml(text) {
    return text
        .replace(
            /&(?:amp|lt|gt|quot|nbsp|mdash|ndash|#39|#x27|#160|#xa0|#x2011|#8209);/gi,
            (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity
        )
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
            String.fromCodePoint(parseInt(hex, 16))
        )
        .replace(/&#(\d+);/g, (_, dec) =>
            String.fromCodePoint(parseInt(dec, 10))
        )
        .replace(/\u00a0/g, ' ')
        .replace(/\u2011/g, '-')
        .replace(/\s+/g, ' ')
        .trim();
}

function stripTags(html) {
    return decodeHtml(html.replace(/<[^>]+>/g, ' '));
}

function parseModelRows(html) {
    const rows = [];
    const trPattern = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let match;
    while ((match = trPattern.exec(html)) !== null) {
        const tr = match[1];
        const skus = [];
        const skuPattern = /data-pricing-product=["']([^"']+)["']/gi;
        let skuMatch;
        while ((skuMatch = skuPattern.exec(tr)) !== null) {
            skus.push(skuMatch[1].trim());
        }
        if (skus.length === 0) continue;

        const firstCell = tr.match(/<td\b[^>]*>([\s\S]*?)<\/td>/i);
        const label = firstCell ? stripTags(firstCell[1]) : '';
        if (!label) continue;

        rows.push({
            label,
            monthlySku: skus[0] ?? null,
            annualSku: skus[1] ?? null,
        });
    }
    return rows;
}

function parseAppleCareOnePrices(html) {
    const text = stripTags(html);
    const individualBase = text.match(
        /Up to three products starting at \$(\d+\.\d{2})\/mo/i
    );
    const individualExtra = text.match(
        /Add more products anytime for \$(\d+\.\d{2})\/mo/i
    );
    const familyMonthly = text.match(
        /All your family[’']s eligible products for \$(\d+\.\d{2})\/mo/i
    );

    return {
        individualBase: individualBase ? Number(individualBase[1]) : null,
        individualAdditional: individualExtra
            ? Number(individualExtra[1])
            : null,
        familyMonthly: familyMonthly ? Number(familyMonthly[1]) : null,
    };
}

async function fetchLiveSnapshot() {
    const headers = {
        'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/json',
        'Accept-Language': 'en-US,en;q=0.9',
    };

    const pageRes = await fetch(APPLECARE_URL, { headers });
    if (!pageRes.ok) {
        throw new Error(
            `Failed to fetch ${APPLECARE_URL}: HTTP ${pageRes.status}`
        );
    }
    const html = await pageRes.text();
    const rawRows = parseModelRows(html);
    if (rawRows.length < 20) {
        throw new Error(
            `Expected at least 20 AppleCare model rows, found ${rawRows.length}. Apple's page markup may have changed.`
        );
    }

    const onePlans = parseAppleCareOnePrices(html);
    const allSkus = Array.from(
        new Set(
            rawRows
                .flatMap((row) => [row.monthlySku, row.annualSku])
                .filter(Boolean)
        )
    );

    const priceRes = await fetch(
        `${PRICE_API_URL}?parts=${encodeURIComponent(allSkus.join(','))}`,
        { headers }
    );
    if (!priceRes.ok) {
        throw new Error(
            `Failed to fetch Apple pricing API: HTTP ${priceRes.status}`
        );
    }
    const priceData = await priceRes.json();
    const items = priceData?.items ?? {};

    const models = rawRows.map((row) => {
        const monthlyItem = row.monthlySku ? items[row.monthlySku] : null;
        const annualItem = row.annualSku ? items[row.annualSku] : null;
        return {
            label: row.label,
            monthlyPrice:
                typeof monthlyItem?.price?.value === 'number'
                    ? monthlyItem.price.value
                    : null,
            annualPrice:
                typeof annualItem?.price?.value === 'number'
                    ? annualItem.price.value
                    : null,
            monthlySku: row.monthlySku,
            annualSku: row.annualSku,
            skuName: monthlyItem?.name ? decodeHtml(monthlyItem.name) : null,
        };
    });

    const missingPrices = models.filter(
        (m) => m.monthlyPrice === null || m.annualPrice === null
    );
    if (missingPrices.length > 0) {
        throw new Error(
            `Missing prices for ${missingPrices.length} row(s): ${missingPrices.map((m) => m.label).join(', ')}`
        );
    }

    return {
        checkedDate: new Date().toISOString().slice(0, 10),
        source: APPLECARE_URL,
        onePlans,
        models,
    };
}

function diffSnapshots(saved, live) {
    const changes = {
        onePlansChanged: [],
        added: [],
        removed: [],
        priceChanged: [],
        skuChanged: [],
    };

    for (const key of [
        'individualBase',
        'individualAdditional',
        'familyMonthly',
    ]) {
        const before = saved.onePlans?.[key] ?? null;
        const after = live.onePlans?.[key] ?? null;
        if (before !== after) {
            changes.onePlansChanged.push({ key, before, after });
        }
    }

    const savedByLabel = new Map(
        (saved.models ?? []).map((entry) => [entry.label, entry])
    );
    const liveByLabel = new Map(
        (live.models ?? []).map((entry) => [entry.label, entry])
    );

    for (const [label, liveRow] of liveByLabel) {
        const savedRow = savedByLabel.get(label);
        if (!savedRow) {
            changes.added.push(liveRow);
            continue;
        }
        if (
            savedRow.monthlyPrice !== liveRow.monthlyPrice ||
            savedRow.annualPrice !== liveRow.annualPrice
        ) {
            changes.priceChanged.push({
                label,
                before: {
                    monthlyPrice: savedRow.monthlyPrice,
                    annualPrice: savedRow.annualPrice,
                },
                after: {
                    monthlyPrice: liveRow.monthlyPrice,
                    annualPrice: liveRow.annualPrice,
                },
                monthlySku: liveRow.monthlySku,
                annualSku: liveRow.annualSku,
                skuName: liveRow.skuName,
            });
        } else if (
            savedRow.monthlySku !== liveRow.monthlySku ||
            savedRow.annualSku !== liveRow.annualSku ||
            savedRow.skuName !== liveRow.skuName
        ) {
            changes.skuChanged.push({
                label,
                before: {
                    monthlySku: savedRow.monthlySku,
                    annualSku: savedRow.annualSku,
                    skuName: savedRow.skuName,
                },
                after: {
                    monthlySku: liveRow.monthlySku,
                    annualSku: liveRow.annualSku,
                    skuName: liveRow.skuName,
                },
            });
        }
    }

    for (const [label, savedRow] of savedByLabel) {
        if (!liveByLabel.has(label)) {
            changes.removed.push(savedRow);
        }
    }

    const hasChanges =
        changes.onePlansChanged.length > 0 ||
        changes.added.length > 0 ||
        changes.removed.length > 0 ||
        changes.priceChanged.length > 0 ||
        changes.skuChanged.length > 0;

    return { hasChanges, changes };
}

async function main() {
    const args = new Set(process.argv.slice(2));
    const writeSnapshot = args.has('--write-snapshot');
    const jsonOnly = args.has('--json');

    const live = await fetchLiveSnapshot();

    if (writeSnapshot) {
        fs.writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(live, null, 2)}\n`);
        console.log(
            `Wrote ${live.models.length} AppleCare models to ${path.relative(ROOT, SNAPSHOT_PATH)} (${live.checkedDate}).`
        );
        return;
    }

    if (!fs.existsSync(SNAPSHOT_PATH)) {
        throw new Error(
            `Snapshot not found at ${SNAPSHOT_PATH}. Run with --write-snapshot first.`
        );
    }

    const saved = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    const { hasChanges, changes } = diffSnapshots(saved, live);

    if (jsonOnly) {
        console.log(
            JSON.stringify(
                {
                    status: hasChanges ? 'CHANGES_DETECTED' : 'NO_CHANGES',
                    checkedDate: live.checkedDate,
                    savedDate: saved.checkedDate ?? null,
                    modelCount: live.models.length,
                    changes,
                },
                null,
                2
            )
        );
    } else if (!hasChanges) {
        console.log(
            `NO_CHANGES (${live.models.length} models verified against ${saved.checkedDate} snapshot).`
        );
    } else {
        console.log(
            `CHANGES_DETECTED (live ${live.checkedDate} vs snapshot ${saved.checkedDate ?? 'unknown'}):`
        );
        if (changes.onePlansChanged.length) {
            console.log('\nAppleCare One plan changes:');
            for (const c of changes.onePlansChanged) {
                console.log(`  - ${c.key}: ${c.before} -> ${c.after}`);
            }
        }
        if (changes.added.length) {
            console.log('\nAdded models:');
            for (const m of changes.added) {
                console.log(
                    `  + ${m.label}: $${m.monthlyPrice}/mo, $${m.annualPrice}/yr (${m.monthlySku} / ${m.annualSku}) [${m.skuName ?? ''}]`
                );
            }
        }
        if (changes.priceChanged.length) {
            console.log('\nPrice changes:');
            for (const c of changes.priceChanged) {
                console.log(
                    `  ~ ${c.label}: $${c.before.monthlyPrice}/$${c.before.annualPrice} -> $${c.after.monthlyPrice}/$${c.after.annualPrice} (${c.monthlySku} / ${c.annualSku})`
                );
            }
        }
        if (changes.skuChanged.length) {
            console.log('\nSKU / hardware generation updates (same price):');
            for (const c of changes.skuChanged) {
                console.log(
                    `  * ${c.label}: ${c.before.skuName ?? c.before.monthlySku} -> ${c.after.skuName ?? c.after.monthlySku}`
                );
            }
        }
        if (changes.removed.length) {
            console.log(
                '\nRemoved from Apple current table (keep as legacy/unrefreshed in catalog):'
            );
            for (const m of changes.removed) {
                console.log(
                    `  - ${m.label} ($${m.monthlyPrice}/mo, $${m.annualPrice}/yr)`
                );
            }
        }
    }

    if (hasChanges) {
        process.exitCode = 2;
    }
}

main().catch((error) => {
    console.error(
        `ERROR: ${error instanceof Error ? error.message : String(error)}`
    );
    process.exitCode = 1;
});
