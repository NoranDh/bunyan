export type ComingUpStatus = "overdue" | "at-risk" | "to-order" | "on-track";

export const dashboard = {
  projectName: "Al-Narjis Villa",
  status: "In progress",
  lastUpdated: "19 JUN",
  budget: 117_165,
  spent: 46_937,
  forecast: {
    handover: "14 Apr 2027",
    planned: "31 Mar",
    slipDays: 14,
  },
  phases: [
    { name: "Preparation", planned: 1_172, spent: 0, progress: 100 },
    { name: "Site", planned: 16_403, spent: 15_300, progress: 100 },
    { name: "Structure", planned: 38_664, spent: 30_325, progress: 75 },
    { name: "MEP", planned: 21_090, spent: 1_312, progress: 22 },
    { name: "Finishes", planned: 32_806, spent: 0, progress: 0 },
    { name: "External", planned: 7_030, spent: 0, progress: 0 },
  ],
  overallProgress: 42,
  comingUp: [
    { when: "Now", title: "Roof slab & beams", detail: "was due 05 Nov · 85%", status: "overdue", href: "/todo" },
    { when: "12 Nov", title: "Electrical conduits · GF", detail: "due · 60% done", status: "at-risk", href: "/todo" },
    { when: "13 Nov", title: "Order PVC conduit & cable", detail: "for Electrical conduits · FF", status: "to-order", href: "/procurement" },
    { when: "16 Nov", title: "Order insulated blocks", detail: "for Parapet & roof blockwork", status: "to-order", href: "/procurement" },
    { when: "20 Nov", title: "Plumbing & drainage rough-in", detail: "due · 40% done", status: "at-risk", href: "/todo" },
    { when: "20 Nov", title: "Electrical conduits · FF", detail: "starts", status: "on-track", href: "/todo" },
  ] satisfies { when: string; title: string; detail: string; status: ComingUpStatus; href: string }[],
  delays: [
    { label: "Roof slab & beams · overdue", amount: "3 days" },
    { label: "Staircase · overdue", amount: "14 days" },
    { label: "Handover forecast slipped", amount: "+14 days" },
  ],
  share: {
    url: "bunyan.app/t/al-narjis-7Kq2",
  },
};

export const CHART_MAX_SAR = 40_000;
export const CHART_TICKS = [0, 10_000, 20_000, 30_000, 40_000];

export function formatTick(value: number) {
  return value === 0 ? "0" : `${value / 1000}K`;
}
