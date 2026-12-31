export interface LabTestCase {
  id: string;
  label: string;
  weight: number;
  hidden?: boolean;
  assertionCode: string;
}

export interface WeeklyLabAssessment {
  week: number;
  title: string;
  prompt: string;
  starterCode: string;
  referenceSolution: string;
  hints: [string, string];
  testCases: LabTestCase[];
}

export const CPP_LAB_ASSESSMENTS: Record<number, WeeklyLabAssessment> = {
  15: {
    week: 15,
    title: 'Graded Lab 15: GUI Pricing & Naira VAT Backend',
    prompt:
      'Implement `double gui_calculate_total(double unit_price, int quantity, double discount_pct)` for the desktop VAT calculator backend. Return `0.0` if `unit_price <= 0.0` or `quantity <= 0`. Clamp `discount_pct` into `[0.0, 50.0]`, apply the discount to `unit_price * quantity`, and add 7.5% VAT (`* 1.075`).',
    starterCode: `#include <iostream>

double gui_calculate_total(double unit_price, int quantity, double discount_pct) {
    // TODO: guard invalid inputs, clamp discount_pct to [0.0, 50.0], apply discount, then add 7.5% VAT
    return 0.0;
}
`,
    referenceSolution: `#include <iostream>

double gui_calculate_total(double unit_price, int quantity, double discount_pct) {
    if (unit_price <= 0.0 || quantity <= 0) return 0.0;
    if (discount_pct < 0.0) discount_pct = 0.0;
    if (discount_pct > 50.0) discount_pct = 50.0;
    double subtotal = unit_price * quantity;
    double discounted = subtotal * (1.0 - discount_pct / 100.0);
    return discounted * 1.075;
}
`,
    hints: [
      'Guard invalid inputs first (`if (unit_price <= 0.0 || quantity <= 0) return 0.0;`) and clamp `discount_pct` to `[0.0, 50.0]`.',
      'Apply discount before VAT: `subtotal * (1.0 - discount_pct / 100.0) * 1.075`.',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Computes exact subtotal + 7.5% VAT with 0% discount',
        weight: 35,
        assertionCode:
          'assert(Math.abs(gui_calculate_total(10000, 2, 0) - 21500) < 1e-6, "20000 * 1.075 should be 21500");',
      },
      {
        id: 't2',
        label: 'Applies 10% discount before 7.5% VAT accurately',
        weight: 35,
        assertionCode:
          'assert(Math.abs(gui_calculate_total(10000, 2, 10) - 19350) < 1e-6, "18000 * 1.075 should be 19350");',
      },
      {
        id: 't3',
        label: 'Hidden: clamps discount_pct into [0, 50] and rejects invalid inputs',
        hidden: true,
        weight: 30,
        assertionCode:
          'assert(Math.abs(gui_calculate_total(1000, 1, 80) - 537.5) < 1e-6 && gui_calculate_total(-50, 2, 0) === 0 && gui_calculate_total(100, 0, 10) === 0, "Clamping or guard check failed");',
      },
    ],
  },
  16: {
    week: 16,
    title: 'Graded Lab 16: Smart Inventory Desktop GUI Controller',
    prompt:
      'Implement two controller helpers for the desktop Smart Inventory GUI: (1) `int gui_sell_selected(std::vector<int>& quantities, int selected_row, int units)` returning `-1` if `selected_row` is out of bounds, `units <= 0`, or `units > quantities[selected_row]`, else deducting `units` and returning remaining stock; (2) `int gui_count_low_stock(const std::vector<int>& quantities, int threshold)` returning the count of items with `qty < threshold`.',
    starterCode: `#include <iostream>
#include <vector>

int gui_sell_selected(std::vector<int>& quantities, int selected_row, int units) {
    // TODO: validate selected_row and units, deduct stock, and return remaining quantity (or -1 on error)
    return -1;
}

int gui_count_low_stock(const std::vector<int>& quantities, int threshold) {
    // TODO: return count of items with quantity < threshold
    return 0;
}
`,
    referenceSolution: `#include <iostream>
#include <vector>

int gui_sell_selected(std::vector<int>& quantities, int selected_row, int units) {
    if (selected_row < 0 || selected_row >= static_cast<int>(quantities.size()) || units <= 0) {
        return -1;
    }
    if (units > quantities[selected_row]) {
        return -1;
    }
    quantities[selected_row] -= units;
    return quantities[selected_row];
}

int gui_count_low_stock(const std::vector<int>& quantities, int threshold) {
    int alerts = 0;
    for (int q : quantities) {
        if (q < threshold) ++alerts;
    }
    return alerts;
}
`,
    hints: [
      'Guard both `selected_row < 0` (no row highlighted) and `selected_row >= static_cast<int>(quantities.size())`.',
      'In `gui_count_low_stock`, count strictly `< threshold` (so `10` is not below `10`).',
    ],
    testCases: [
      {
        id: 't1',
        label: 'Deducts valid sale and returns remaining quantity',
        weight: 35,
        assertionCode:
          'const q = [15, 8, 10]; assert(gui_sell_selected(q, 0, 3) === 12 && q[0] === 12, "Expected remaining 12");',
      },
      {
        id: 't2',
        label: 'Counts low-stock items strictly below threshold',
        weight: 35,
        assertionCode:
          'assert(gui_count_low_stock([15, 8, 10, 3], 10) === 2, "Only 8 and 3 are strictly < 10");',
      },
      {
        id: 't3',
        label: 'Hidden: rejects selected_row == -1, overselling, and empty vector',
        hidden: true,
        weight: 30,
        assertionCode:
          'const q = [5]; assert(gui_sell_selected(q, -1, 1) === -1 && gui_sell_selected(q, 0, 9) === -1 && gui_count_low_stock([], 10) === 0, "Boundary checks failed");',
      },
    ],
  },
};
