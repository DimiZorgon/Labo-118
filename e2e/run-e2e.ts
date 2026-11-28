import type { FeatureId, TestCase, TierId } from './harness';
import { TIER1_TESTS } from './tier1-features';
import { TIER2_TESTS } from './tier2-boundaries';
import { TIER3_TESTS } from './tier3-combinations';
import { TIER4_TESTS } from './tier4-scenarios';

function parseCliArgs(argv: string[]): { tierFilter?: TierId; featureFilter?: FeatureId; verbose: boolean } {
  let tierFilter: TierId | undefined;
  let featureFilter: FeatureId | undefined;
  let verbose = false;

  for (const arg of argv) {
    if (arg.startsWith('--tier=')) {
      const n = Number(arg.slice('--tier='.length));
      if (n === 1 || n === 2 || n === 3 || n === 4) {
        tierFilter = n;
      } else {
        throw new Error(`Invalid --tier value: ${arg} (expected 1..4)`);
      }
    } else if (arg.startsWith('--feature=')) {
      const f = arg.slice('--feature='.length).toUpperCase() as FeatureId;
      if (/^F([1-9]|1[0-5])$/.test(f)) {
        featureFilter = f;
      } else {
        throw new Error(`Invalid --feature value: ${arg} (expected F1..F15)`);
      }
    } else if (arg === '--verbose' || arg === '-v') {
      verbose = true;
    } else {
      throw new Error(
        `Unknown or malformed argument: ${arg} (supported: --tier=1..4, --feature=F1..F15, --verbose, -v)`
      );
    }
  }
  return { tierFilter, featureFilter, verbose };
}

interface TestResult {
  test: TestCase;
  passed: boolean;
  durationMs: number;
  error?: string;
}

async function main(): Promise<void> {
  let parsedArgs: { tierFilter?: TierId; featureFilter?: FeatureId; verbose: boolean };
  try {
    parsedArgs = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
  const { tierFilter, featureFilter, verbose } = parsedArgs;

  const allTests: TestCase[] = [
    ...TIER1_TESTS,
    ...TIER2_TESTS,
    ...TIER3_TESTS,
    ...TIER4_TESTS,
  ];

  const selected = allTests.filter((tc) => {
    if (tierFilter !== undefined && tc.tier !== tierFilter) return false;
    if (featureFilter !== undefined) {
      const matchesPrimary = tc.feature === featureFilter;
      const matchesList = tc.features?.includes(featureFilter) ?? false;
      if (!matchesPrimary && !matchesList) return false;
    }
    return true;
  });

  if (selected.length === 0) {
    console.error('No tests matched the provided filters.');
    process.exit(1);
  }

  const startAll = performance.now();
  const results: TestResult[] = [];

  for (const tc of selected) {
    const t0 = performance.now();
    try {
      await tc.run();
      const dur = performance.now() - t0;
      results.push({ test: tc, passed: true, durationMs: dur });
      if (verbose) {
        console.log(`PASS [T${tc.tier}][${tc.feature}] ${tc.id} — ${tc.title} (${dur.toFixed(1)}ms)`);
      }
    } catch (err) {
      const dur = performance.now() - t0;
      const msg = err instanceof Error ? err.message : String(err);
      results.push({ test: tc, passed: false, durationMs: dur, error: msg });
      if (verbose) {
        console.log(`FAIL [T${tc.tier}][${tc.feature}] ${tc.id} — ${tc.title}: ${msg}`);
      }
    }
  }

  const totalMs = performance.now() - startAll;
  const passedCount = results.filter((r) => r.passed).length;
  const failedResults = results.filter((r) => !r.passed);

  console.log('\n=== Labo 118 E2E Suite Summary ===');
  console.log(`Total: ${results.length} | Passed: ${passedCount} | Failed: ${failedResults.length} | Duration: ${(totalMs / 1000).toFixed(2)}s`);

  console.log('\n--- Per-Tier Breakdown ---');
  for (const tier of [1, 2, 3, 4] as TierId[]) {
    const tierRes = results.filter((r) => r.test.tier === tier);
    if (tierRes.length === 0) continue;
    const tierPass = tierRes.filter((r) => r.passed).length;
    const tierFail = tierRes.length - tierPass;
    console.log(`  Tier ${tier}: ${tierPass}/${tierRes.length} passed (${tierFail} failed)`);
  }

  console.log('\n--- Per-Feature Breakdown ---');
  const features: FeatureId[] = [
    'F1', 'F2', 'F3', 'F4', 'F5',
    'F6', 'F7', 'F8', 'F9', 'F10',
    'F11', 'F12', 'F13', 'F14', 'F15',
  ];
  for (const f of features) {
    const fRes = results.filter((r) => r.test.feature === f || r.test.features?.includes(f));
    if (fRes.length === 0) continue;
    const fPass = fRes.filter((r) => r.passed).length;
    const fFail = fRes.length - fPass;
    const status = fFail === 0 ? 'PASS' : 'FAIL';
    console.log(`  ${f.padEnd(3)}: ${status} (${fPass}/${fRes.length} passed, ${fFail} failed)`);
  }

  if (failedResults.length > 0) {
    console.log('\n--- Failures ---');
    for (const f of failedResults) {
      console.log(`  FAIL [T${f.test.tier}][${f.test.feature}] ${f.test.id}: ${f.test.title}`);
      console.log(`       -> ${f.error}`);
    }
    process.exit(1);
  }

  console.log('\nALL E2E TESTS PASSED.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Unhandled E2E runner error:', err);
  process.exit(1);
});
