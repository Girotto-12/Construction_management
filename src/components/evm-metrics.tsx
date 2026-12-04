"use client";
import { useMemo } from "react";
import { evmMetrics } from "@/lib/evm";
import { money, percent, type Project } from "@/lib/domain";

export function EvmMetrics({
  project,
  asOf,
}: {
  project: Project;
  asOf: string;
}) {
  const m = useMemo(() => evmMetrics(project, asOf), [project, asOf]);
  const currency = project.currency || "USD";

  const formatIndex = (n: number) =>
    Number.isFinite(n) ? n.toFixed(2) : "—";

  const indexClass = (n: number, goodAbove = true) => {
    if (!Number.isFinite(n)) return "";
    if (goodAbove) return n >= 0.98 ? "positive" : n >= 0.9 ? "" : "negative";
    return n <= 1.02 ? "positive" : n <= 1.1 ? "" : "negative";
  };

  return (
    <section className="panel evm-metrics" aria-label="Métricas Earned Value">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">EARNED VALUE MANAGEMENT</span>
          <h2>Desempenho de custo e prazo</h2>
          <p>
            CPI, SPI e TCPI calculados com base no orçamento, progresso físico e
            custos lançados (moeda: {currency}).
          </p>
        </div>
      </div>

      <div className="metrics evm-grid">
        <div className="metric">
          <span>CPI</span>
          <strong className={indexClass(m.cpi)}>{formatIndex(m.cpi)}</strong>
          <small>Eficiência de custo</small>
        </div>
        <div className="metric">
          <span>SPI</span>
          <strong className={indexClass(m.spi)}>{formatIndex(m.spi)}</strong>
          <small>Eficiência de prazo</small>
        </div>
        <div className="metric">
          <span>TCPI</span>
          <strong className={indexClass(m.tcpi, false)}>
            {formatIndex(m.tcpi)}
          </strong>
          <small>Eficiência necessária</small>
        </div>
        <div className="metric">
          <span>EAC</span>
          <strong>{money(m.eac, currency)}</strong>
          <small>Previsão de custo final</small>
        </div>
      </div>

      <div className="evm-details">
        <div>
          <span>BAC (orçamento)</span>
          <strong>{money(m.bac, currency)}</strong>
        </div>
        <div>
          <span>PV (planejado)</span>
          <strong>{money(m.pv, currency)}</strong>
        </div>
        <div>
          <span>EV (agregado)</span>
          <strong>{money(m.ev, currency)}</strong>
        </div>
        <div>
          <span>AC (real)</span>
          <strong>{money(m.ac, currency)}</strong>
        </div>
        <div>
          <span>CV (var. custo)</span>
          <strong className={m.cv < 0 ? "negative" : "positive"}>
            {money(m.cv, currency)}
          </strong>
        </div>
        <div>
          <span>SV (var. prazo)</span>
          <strong className={m.sv < 0 ? "negative" : "positive"}>
            {money(m.sv, currency)}
          </strong>
        </div>
        <div>
          <span>VAC (var. final)</span>
          <strong className={m.vac < 0 ? "negative" : "positive"}>
            {money(m.vac, currency)}
          </strong>
        </div>
      </div>

      <p className="panel-note">
        EV limitado a 100% do orçamento do serviço. PV usa distribuição linear
        entre início e fim. TCPI indica a eficiência de custo necessária daqui
        para frente para terminar no BAC.
      </p>
    </section>
  );
}
