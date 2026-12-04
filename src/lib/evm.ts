import Decimal from "decimal.js";
import type { Project } from "./domain";
import { executed, leaves } from "./domain";

/**
 * Métricas de custo do Earned Value Management (EVM).
 * Valores em centavos (USD ou a moeda do projeto).
 */
export type CostEvm = {
  bac: number; // Budget at Completion
  ev: number; // Earned Value
  ac: number; // Actual Cost
  cv: number; // Cost Variance (EV - AC)
  cpi: number; // Cost Performance Index (EV / AC)
  eac: number; // Estimate at Completion (BAC / CPI)
  vac: number; // Variance at Completion (BAC - EAC)
  tcpi: number; // To-Complete Performance Index para o BAC
};

/**
 * Calcula as métricas de custo EVM para uma data de status.
 * EV = % físico concluído × orçamento do serviço (limitado a 100%).
 * Moeda: usa os unitCostCents do projeto (recomendado USD para o mercado americano).
 */
export function costEvm(project: Project, date: string): CostEvm {
  const items = leaves(project);

  const bac = items.reduce(
    (s, p) =>
      s +
      new Decimal(p.quantity)
        .mul(p.unitCostCents)
        .toDecimalPlaces(0)
        .toNumber(),
    0
  );

  let ev = 0;
  let ac = 0;

  for (const p of items) {
    const executedQty = executed(project, p, date);
    const percentComplete = Math.min(1, p.quantity > 0 ? executedQty / p.quantity : 0);
    ev += new Decimal(percentComplete)
      .mul(p.quantity)
      .mul(p.unitCostCents)
      .toDecimalPlaces(0)
      .toNumber();

    ac += project.costs
      .filter(c => c.packageId === p.id && c.date <= date)
      .reduce((s, c) => s + c.amountCents, 0);
  }

  const cpi = ac === 0 ? 1 : ev / ac;
  const cv = ev - ac;
  const eac = cpi === 0 ? bac : Math.round(bac / cpi);
  const vac = bac - eac;

  const remainingWork = bac - ev;
  const remainingBudget = bac - ac;
  const tcpi =
    remainingBudget <= 0 ? Infinity : remainingWork / remainingBudget;

  return { bac, ev, ac, cv, cpi, eac, vac, tcpi };
}
