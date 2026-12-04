import Decimal from "decimal.js";
import type { Project } from "./domain";
import { executed, leaves, plannedRatio } from "./domain";

/**
 * Métricas completas de Earned Value Management (EVM).
 * Valores em centavos. Moeda recomendada: USD.
 */
export type EvmMetrics = {
  bac: number; // Budget at Completion
  pv: number; // Planned Value
  ev: number; // Earned Value
  ac: number; // Actual Cost
  sv: number; // Schedule Variance (EV - PV)
  cv: number; // Cost Variance (EV - AC)
  spi: number; // Schedule Performance Index (EV / PV)
  cpi: number; // Cost Performance Index (EV / AC)
  eac: number; // Estimate at Completion (BAC / CPI)
  vac: number; // Variance at Completion (BAC - EAC)
  tcpi: number; // To-Complete Performance Index (para o BAC)
};

/**
 * Calcula as métricas EVM para uma data de status.
 * - EV = % físico concluído × orçamento do serviço (limitado a 100%)
 * - PV = % planejado (linear) × orçamento do serviço
 */
export function evmMetrics(project: Project, date: string): EvmMetrics {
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

  let pv = 0;
  let ev = 0;
  let ac = 0;

  for (const p of items) {
    const budget = new Decimal(p.quantity)
      .mul(p.unitCostCents)
      .toDecimalPlaces(0)
      .toNumber();

    const plannedPct = plannedRatio(p, date);
    pv += new Decimal(plannedPct).mul(budget).toDecimalPlaces(0).toNumber();

    const executedQty = executed(project, p, date);
    const percentComplete = Math.min(
      1,
      p.quantity > 0 ? executedQty / p.quantity : 0
    );
    ev += new Decimal(percentComplete).mul(budget).toDecimalPlaces(0).toNumber();

    ac += project.costs
      .filter(c => c.packageId === p.id && c.date <= date)
      .reduce((s, c) => s + c.amountCents, 0);
  }

  const spi = pv === 0 ? 1 : ev / pv;
  const cpi = ac === 0 ? 1 : ev / ac;
  const sv = ev - pv;
  const cv = ev - ac;
  const eac = cpi === 0 ? bac : Math.round(bac / cpi);
  const vac = bac - eac;

  const remainingWork = bac - ev;
  const remainingBudget = bac - ac;
  const tcpi =
    remainingBudget <= 0 ? Infinity : remainingWork / remainingBudget;

  return { bac, pv, ev, ac, sv, cv, spi, cpi, eac, vac, tcpi };
}

// Alias de compatibilidade com a versão anterior
export const costEvm = evmMetrics;
export type CostEvm = EvmMetrics;
