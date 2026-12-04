import type { Project, WorkPackage, Entry, Cost } from "./domain";
const rooms = [
  {
    id: "quarto1",
    name: "Bedroom 1",
    area: 24,
    x: 45,
    y: 40,
    width: 170,
    height: 150,
  },
  {
    id: "quarto2",
    name: "Bedroom 2",
    area: 24,
    x: 220,
    y: 40,
    width: 170,
    height: 150,
  },
  {
    id: "banheiro",
    name: "Bathroom",
    area: 10,
    x: 395,
    y: 40,
    width: 115,
    height: 150,
  },
  {
    id: "sala",
    name: "Living Room",
    area: 54,
    x: 45,
    y: 195,
    width: 265,
    height: 210,
  },
  {
    id: "cozinha",
    name: "Kitchen",
    area: 30,
    x: 315,
    y: 195,
    width: 195,
    height: 210,
  },
];
const base = {
  roomId: null,
  layer: null,
  unit: "",
  precision: 2,
  quantity: 0,
  unitCostCents: 0,
  weight: 0,
  start: "2026-08-03",
  end: "2026-12-18",
};
const groups: WorkPackage[] = [
  { ...base, id: "preparacao", parentId: null, code: "01", name: "Preparation" },
  {
    ...base,
    id: "estrutura",
    parentId: null,
    code: "02",
    name: "Structure & Enclosure",
  },
  {
    ...base,
    id: "instalacoes",
    parentId: null,
    code: "03",
    name: "MEP",
  },
  {
    ...base,
    id: "acabamento",
    parentId: null,
    code: "04",
    name: "Finishes",
  },
  { ...base, id: "entrega", parentId: null, code: "05", name: "Closeout" },
];
export function createDemo(): Project {
  const packages: WorkPackage[] = [
    ...groups,
    {
      ...base,
      id: "projeto",
      parentId: "preparacao",
      code: "01.01",
      name: "Design & Mobilization",
      unit: "stages",
      precision: 0,
      quantity: 5,
      unitCostCents: 480000, // $4,800
      weight: 5,
      start: "2026-08-03",
      end: "2026-08-20",
    },
    {
      ...base,
      id: "fundacao",
      parentId: "estrutura",
      code: "02.01",
      name: "Foundation & Structure",
      unit: "m³",
      precision: 3,
      quantity: 40,
      unitCostCents: 420000, // ~$4,200 / m³
      weight: 25,
      start: "2026-08-17",
      end: "2026-09-11",
    },
    ...rooms.map(
      (r, i): WorkPackage => ({
        ...base,
        id: "alv-" + r.id,
        parentId: "estrutura",
        code: "02.0" + (i + 2),
        name: "Framing / Masonry",
        roomId: r.id,
        layer: "alvenaria",
        unit: "m²",
        quantity: 40,
        unitCostCents: 8500, // ~$85 / m²
        weight: 4,
        start: "2026-09-07",
        end: "2026-10-09",
      })
    ),
    ...rooms.map(
      (r, i): WorkPackage => ({
        ...base,
        id: "ele-" + r.id,
        parentId: "instalacoes",
        code: "03.0" + (i + 1),
        name: "Electrical",
        roomId: r.id,
        layer: "eletrica",
        unit: "points",
        precision: 0,
        quantity: 12,
        unitCostCents: 85000, // $850 / point
        weight: 2,
        start: "2026-09-21",
        end: "2026-10-23",
      })
    ),
    {
      ...base,
      id: "hidraulica",
      parentId: "instalacoes",
      code: "03.06",
      name: "Plumbing",
      unit: "points",
      precision: 0,
      quantity: 30,
      unitCostCents: 120000, // $1,200 / point
      weight: 10,
      start: "2026-09-21",
      end: "2026-10-23",
    },
    ...rooms.map(
      (r, i): WorkPackage => ({
        ...base,
        id: "piso-" + r.id,
        parentId: "acabamento",
        code: "04.0" + (i + 1),
        name: "Flooring",
        roomId: r.id,
        layer: "pisos",
        unit: "m²",
        quantity: r.area,
        unitCostCents: 9500, // ~$95 / m²
        weight: 3,
        start: "2026-10-05",
        end: "2026-11-06",
      })
    ),
    {
      ...base,
      id: "pintura",
      parentId: "acabamento",
      code: "04.06",
      name: "Paint & Finishes",
      unit: "m²",
      quantity: 350,
      unitCostCents: 2800, // ~$28 / m²
      weight: 10,
      start: "2026-11-09",
      end: "2026-12-04",
    },
    {
      ...base,
      id: "vistoria",
      parentId: "entrega",
      code: "05.01",
      name: "Inspection & Closeout",
      unit: "stages",
      precision: 0,
      quantity: 4,
      unitCostCents: 250000, // $2,500
      weight: 5,
      start: "2026-12-07",
      end: "2026-12-18",
    },
  ];
  const amounts: Record<string, number> = {
    projeto: 5,
    fundacao: 40,
    hidraulica: 12,
  };
  rooms.forEach((r, i) => {
    amounts["alv-" + r.id] = [40, 32, 28, 30, 20][i];
    amounts["ele-" + r.id] = [8, 4, 5, 5, 2][i];
  });
  const entries: Entry[] = Object.entries(amounts).map(
    ([packageId, quantity], i) => ({
      id: "seed-" + i,
      requestId: "seed-" + i,
      packageId,
      quantity,
      date:
        packageId === "projeto"
          ? "2026-08-20"
          : packageId === "fundacao"
            ? "2026-09-11"
            : "2026-10-02",
      note: "Sample measurement",
      createdAt: "2026-10-02T18:00:00Z",
    })
  );
  const costs: Cost[] = entries.map((entry, i) => ({
    id: "cost-" + i,
    requestId: "cost-" + i,
    packageId: entry.packageId,
    date: entry.date,
    amountCents: Math.round(
      entry.quantity *
        packages.find(p => p.id === entry.packageId)!.unitCostCents *
        (i % 3 === 0 ? 1.08 : 0.95)
    ),
    category: i % 2 ? "material" : "mao-de-obra",
    description: "Sample cost",
    createdAt: entry.createdAt,
  }));
  return {
    id: "demo-horizonte",
    name: "Horizon Residence",
    company: "Demo Construction Co.",
    start: "2026-08-03",
    end: "2026-12-18",
    timezone: "America/Denver",
    currency: "USD",
    rooms,
    packages,
    entries,
    costs,
  };
}
