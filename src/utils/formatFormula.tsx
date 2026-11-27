import type { ReactNode } from 'react';
import { formatChargeSuffix } from '../engine/chemistry';

/**
 * Splits a chemical formula string into its molecular body and trailing ionic charge text.
 * - When `charge` is explicitly provided (recommended), uses the exact suffix so
 *   single-charged ions ending in a digit ("NH4+", "NO3-", "HCO3-") are NEVER misparsed
 *   as multi-charged ions ("NH⁴⁺", "NO³⁻").
 * - Supports explicit caret syntax ("SO4^2-", "NH4^+").
 * - When `charge` is omitted on flat strings, only treats a trailing digit as charge
 *   magnitude when preceded by another digit (e.g., "SO42-" -> "SO4" + "2-"), keeping
 *   "NH4+" -> "NH4" + "+" and "NO3-" -> "NO3" + "-".
 */
export function splitFormulaAndCharge(
  formula: string,
  charge?: number
): { body: string; chargeText: string } {
  if (!formula) return { body: '', chargeText: '' };

  // 1. Explicit caret syntax (e.g. "SO4^2-")
  const caretMatch = formula.match(/\^([2-9]?[+-])$/);
  if (caretMatch) {
    return {
      body: formula.slice(0, -caretMatch[0].length),
      chargeText: caretMatch[1],
    };
  }

  // 2. Known numeric charge provided by caller (zero ambiguity)
  if (charge !== undefined) {
    if (charge === 0) return { body: formula, chargeText: '' };
    const expectedSuffix = formatChargeSuffix(charge);
    if (formula.endsWith(expectedSuffix)) {
      return {
        body: formula.slice(0, -expectedSuffix.length),
        chargeText: expectedSuffix,
      };
    }
    return { body: formula, chargeText: expectedSuffix };
  }

  // 3. Fallback when charge is omitted:
  //    - Two trailing digits before +/- (e.g. "SO42-", "CO32-", "PO43-") => last digit is charge magnitude
  const twoDigitsCharge = formula.match(/(\d)([2-9][+-])$/);
  if (twoDigitsCharge) {
    return {
      body: formula.slice(0, -twoDigitsCharge[2].length),
      chargeText: twoDigitsCharge[2],
    };
  }

  //    - Single-atom monatomic ion like "Ca2+", "Fe3+", "O2-" (Wait: "O2-" could be superoxide,
  //      so only treat single-letter/two-letter monatomic metal + digit + +/- without prior digits)
  const monatomicMulti = formula.match(/^([A-Z][a-z]?)([2-9][+-])$/);
  if (monatomicMulti && !['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'].includes(monatomicMulti[1])) {
    return {
      body: monatomicMulti[1],
      chargeText: monatomicMulti[2],
    };
  }

  //    - Otherwise trailing + or - is a unit charge ("NH4+" -> "NH4" + "+", "NO3-" -> "NO3" + "-")
  const unitCharge = formula.match(/([+-])$/);
  if (unitCharge) {
    return {
      body: formula.slice(0, -1),
      chargeText: unitCharge[1],
    };
  }

  return { body: formula, chargeText: '' };
}

/**
 * Renders chemical formulas such as "H2O", "SO42-", "NH4+", "NO3-", "Pt(NH3)2Cl2"
 * with proper typographic <sub> subscripts and <sup> ionic charges.
 */
export function FormattedFormula({
  formula,
  charge,
  className = '',
}: {
  formula: string;
  charge?: number;
  className?: string;
}) {
  if (!formula) return null;

  const { body, chargeText } = splitFormulaAndCharge(formula, charge);

  // Split digits that represent atom counts into <sub>
  const parts: ReactNode[] = [];
  const regex = /(\d+)|([^\d]+)/g;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(body)) !== null) {
    if (match[1]) {
      parts.push(
        <sub key={`s-${idx++}`} className="text-[0.72em] leading-none">
          {match[1]}
        </sub>
      );
    } else if (match[2]) {
      parts.push(<span key={`t-${idx++}`}>{match[2]}</span>);
    }
  }

  if (chargeText) {
    parts.push(
      <sup key="charge" className="ml-[1px] text-[0.72em] font-bold leading-none">
        {chargeText.replace('-', '−')}
      </sup>
    );
  }

  return <span className={`font-mono tracking-tight ${className}`}>{parts}</span>;
}
