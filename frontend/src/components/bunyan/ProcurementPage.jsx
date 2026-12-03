'use client';

// ProcurementPage — generated from the Bunyan design canvas (Procurement.dc.html).
// Every size, gap, radius and colour is copied 1:1 from the design.
// Light/dark colours that switch with the theme carry a "bn-…" class; the
// dark values live in styles/bunyan.css.

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import { sx } from './sx';
import { ROUTES } from './routes';
import { useTheme } from '@/lib/theme';
import { LOGO_SRC } from './assets';
import { Chip, matches, NoMatches, ProjectSwitcher } from './controls';

const INITIAL_STATE = { dark: false, filter: 'All', q: '', highlight: '', flashItem: '', flashN: 0 };

// The materials of the To-do task you came from (?wp=) light up, hold, then fade.
const ROW_FLASH_CSS = `
@keyframes bn-row-flash {
  0% { background-color: rgba(232, 190, 110, 0); box-shadow: inset 4px 0 0 rgba(192, 133, 82, 0); }
  12%, 55% { background-color: rgba(232, 190, 110, 0.38); box-shadow: inset 4px 0 0 rgba(192, 133, 82, 1); }
  100% { background-color: rgba(232, 190, 110, 0); box-shadow: inset 4px 0 0 rgba(192, 133, 82, 0); }
}
.bn-row-flash { animation: bn-row-flash 3.6s ease-out 0.25s both; }
`;
const STATUSES = ['To order', 'Ordered', 'Delivered'];

// `live` (optional) is the open project from the backend, mapped in lib/bunyan-live.ts.
// Without it the page shows the design's sample data.
function renderVals(state, setState, live) {
    const f = (n) => n.toLocaleString('en-US');
    const data = live ? live.data : [
      ['Site', [
        ['Ready-mix concrete', 'C30, 20 mm aggregate, SRC', 'Footings & neck columns', 'm³', 210, 62, 'Al-Rashed Readymix', 'Delivered', 'edited'],
        ['Bituminous membrane', '4 mm, torch-applied', 'Foundation waterproofing', 'roll', 60, 38, 'Gulf Insulation', 'Delivered', 'edited']
      ]],
      ['Structure', [
        ['Rebar Ø16', 'Grade 60, deformed', 'First floor slab & beams', 'ton', 14, 720, 'Watani Steel', 'Delivered', 'edited'],
        ['Rebar Ø12', 'Grade 60, deformed', 'Roof slab & beams', 'ton', 9, 735, 'Watani Steel', 'Delivered', 'edited'],
        ['Formwork plywood', '18 mm film-faced', 'First floor slab & beams', 'sheet', 180, 14, 'Al-Khaleej Timber', 'Delivered', 'est'],
        ['Portland cement', 'OPC, 50 kg bag', 'Ground floor blockwork', 'bag', 900, 4.2, 'Yamama Cement', 'Ordered', 'edited'],
        ['Hollow concrete blocks', '20 × 20 × 40 cm', 'First floor blockwork', 'pc', 9500, 0.62, 'Riyadh Blocks', 'Ordered', 'est'],
        ['Insulated blocks', '20 cm, polystyrene core', 'Parapet & roof blockwork', 'pc', 4200, 0.95, 'Riyadh Blocks', 'To order', 'est'],
        ['Washed sand', 'Plaster grade', 'Ground floor blockwork', 'm³', 160, 9, 'Local quarry', 'Delivered', 'est']
      ]],
      ['MEP', [
        ['PVC drainage pipe', '110 mm, Class B', 'Plumbing & drainage rough-in', 'm', 320, 4.1, 'Saudi Pipes', 'Ordered', 'est'],
        ['PPR water pipe', '25 mm, PN20', 'Plumbing & drainage rough-in', 'm', 450, 1.6, 'Saudi Pipes', 'To order', 'est'],
        ['PVC conduit', '20 mm, heavy gauge', 'Electrical conduits · FF', 'm', 1800, 0.45, 'Al-Fanar Electric', 'To order', 'est'],
        ['Copper cable', '2.5 mm², 100 m roll', 'Electrical conduits · FF', 'roll', 40, 46, 'Al-Fanar Electric', 'To order', 'est'],
        ['Split AC unit', '24,000 BTU, inverter', 'HVAC ducting & drains', 'unit', 8, 610, '[SUPPLIER]', 'To order', 'est']
      ]],
      ['Finishes', [
        ['Wet-area waterproofing', 'Type not decided', 'Wet-area waterproofing', 'kg', 420, null, '—', 'To order', null],
        ['Porcelain floor tiles', '60 × 60 cm, matt', 'Floor & wall tiling', 'm²', 520, 11.5, 'Saudi Ceramics', 'To order', 'est'],
        ['Ceramic wall tiles', '30 × 60 cm, wet areas', 'Floor & wall tiling', 'm²', 260, 8, 'Saudi Ceramics', 'To order', 'est'],
        ['Interior emulsion paint', '18 L pail, washable', 'Painting', 'pail', 70, 34, 'Jotun', 'To order', 'est'],
        ['Aluminium windows', 'Double-glazed, thermal break', 'Aluminium windows', 'm²', 95, 92, 'Al-Ajmi Aluminium', 'To order', 'edited', true],
        ['Interior doors', 'HDF solid core, with frame', 'Doors & joinery', 'pc', 22, 145, '[SUPPLIER]', 'To order', 'est', true]
      ]],
      ['External', [
        ['Interlock pavers', '8 cm, grey', 'Driveway & paving', 'm²', 260, 7.5, 'Riyadh Blocks', 'To order', 'est']
      ]]
    ];
    const statusStyle = (s) => s === 'Delivered'
      ? 'justify-self: start; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #ecf4ef; color: #3e7a57; white-space: nowrap'
      : s === 'Ordered'
        ? 'justify-self: start; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #e1eaf3; color: #3a6896; white-space: nowrap'
        : 'justify-self: start; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #f8efe6; color: #96603a; white-space: nowrap';
    const base = 'display: grid; grid-template-columns: minmax(190px, 1.5fr) minmax(140px, 1.1fr) 56px 72px 132px 92px 126px 100px; gap: 0; align-items: stretch; padding: 0 16px; border-bottom: 1px solid #e6eeee; ';
    // Status chips and the search box narrow the table; subtotals follow what is shown.
    const keep = ([item, spec, task, , , , supplier, status]) =>
      (state.filter === 'All' || status === state.filter) && matches(state.q, item, spec, task, supplier);
    const groups = data.map(([name, rows]) => {
      let sub = 0;
      const out = rows.filter(keep).map(([item, spec, task, unit, qty, price, supplier, status, kind, over, wp], i) => {
        const total = price == null ? null : Math.round(qty * price);
        if (total) sub += total;
        // Flashed: the To-do task's materials (?wp=) or the item picked in a side panel.
        const hl = (!!state.highlight && wp === state.highlight) || (!!state.flashItem && item === state.flashItem);
        return {
          hl,
          // A new key on each pick restarts the flash when the same item is clicked again.
          key: hl ? `${i}-flash-${state.flashN}` : String(i),
          item, spec, task, unit, supplier, status,
          qty: f(qty),
          price: price == null ? 'needs price' : price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          priceStyle: price == null
            ? 'padding: 3px 10px; border: 1.5px dashed #8f6210; background: #faf3e3; color: #8f6210; border-radius: 999px; font-size: 11px; font-weight: 600'
            : 'min-width: 52px; text-align: right; padding: 4px 10px; border: 1.5px solid #d6dfdf; border-radius: 999px; background: #FFFFFF',
          total: total == null ? '—' : f(total),
          est: kind === 'est', edited: kind === 'edited',
          statusStyle: statusStyle(status),
          rowStyle: base + (over ? 'box-shadow: inset 4px 0 0 #b4443a; background: #fdf6f5' : 'background: transparent')
        };
      });
      return { name, rows: out, count: out.length, subtotal: f(sub) };
    }).filter((g) => g.count);
    const allRows = data.flatMap(([, rows]) => rows);
    const shownCount = groups.reduce((n, g) => n + g.count, 0);
    const shownTotal = f(groups.reduce((n, g) => n + g.rows.reduce((m, r) => m + (r.total === '—' ? 0 : Number(r.total.replace(/,/g, ''))), 0), 0));
    const filters = ['All', ...STATUSES].map((label) => ({
      label,
      on: state.filter === label,
      pick: () => setState({ filter: label }),
      count: label === 'All' ? allRows.length : allRows.filter((r) => r[7] === label).length
    }));
    const search = {
      q: state.q,
      setQ: (e) => setState({ q: e.target.value }),
      filtered: state.filter !== 'All' || !!state.q.trim(),
      reset: () => setState({ filter: 'All', q: '' })
    };
    // "See all" under Highest-cost items: clear the filters and scroll to the full table.
    const seeAll = (e) => {
      e.preventDefault();
      setState({ filter: 'All', q: '' });
      const table = document.getElementById('procurement-items');
      if (!table) return;
      table.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // If smooth scrolling didn't run (some embedded browsers), jump there instead.
      setTimeout(() => {
        if (Math.abs(table.getBoundingClientRect().top) > 40) table.scrollIntoView({ block: 'start' });
      }, 700);
    };
    const totalSar = live ? live.total : 123460;
    const stData = live ? live.stData : [['Delivered', 18, 35955, 'background: #3e7a57'], ['Ordered', 9, 10982, 'background: #3a6896'], ['To order', 37, 76523, 'background: #f8efe6; border: 1.5px dashed #96603a; box-sizing: border-box']];
    const status = stData.map(([name, items, v, fill]) => ({
      name, items, value: f(v), pct: (totalSar ? Math.round(v / totalSar * 100) : 0) + '%',
      seg: 'flex: ' + v + ' 1 0; border-radius: 6px; ' + fill,
      key: 'width: 12px; height: 12px; border-radius: 3px; flex: 0 0 auto; ' + fill
    }));
    const catData = live ? live.catData : [['Concrete & steel', 41200, '#477176'], ['Finishes', 33690, '#c08552'], ['MEP', 24310, '#5b7fa6'], ['Blocks', 12860, '#f5f5f2'], ['External', 11400, '#c9b27c']];
    const cats = catData.map(([name, v, c]) => ({
      name, value: f(v),
      seg: 'flex: ' + v + ' 1 0; border-radius: 6px; box-sizing: border-box; border: 1px solid rgba(20,38,42,0.12); background: ' + c,
      dot: 'width: 10px; height: 10px; border-radius: 3px; flex: 0 0 auto; box-sizing: border-box; border: 1px solid rgba(20,38,42,0.18); background: ' + c
    }));
    const top = (live ? live.top : [['Ready-mix concrete C30', 'Site', 13020], ['Rebar Ø16', 'Structure', 10080], ['Aluminium windows', 'Finishes', 8740], ['Rebar Ø12', 'Structure', 6615], ['Porcelain floor tiles', 'Finishes', 5980]])
      .map(([name, phase, v], i) => ({ n: i + 1, name, phase, value: f(v) }));
    const longLead = live ? live.longLead : [
      { name: 'Aluminium windows', lead: '8 weeks', needed: '06 Feb', orderBy: '12 Dec' },
      { name: 'Porcelain floor tiles', lead: '6 weeks', needed: '27 Jan', orderBy: '16 Dec' },
      { name: 'Split AC units', lead: '6 weeks', needed: '01 Mar', orderBy: '18 Jan' },
      { name: 'Interior doors', lead: '6 weeks', needed: '05 Mar', orderBy: '22 Jan' }
    ];
    const info = {
      projectName: live ? live.projectName : 'Al-Narjis Villa',
      projectLine: live ? live.projectLine : 'Al-Narjis Villa · Client · A. Al-Harbi',
      count: live ? live.count : 64,
      shown: live ? live.count : 21,
      totalLabel: f(totalSar)
    };
    const isDark = !!state.dark;
    const theme = {
      dark: isDark,
      themeClass: isDark ? 'dark' : '',
      toggleDark: () => setState({ dark: !state.dark }),
      sw: {
        icon: isDark ? 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' : 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
        track: 'position: relative; width: 62px; height: 36px; padding: 0; border-radius: 999px; cursor: pointer; box-sizing: border-box; ' + (isDark ? 'background: #20262a; border: 1.5px solid rgba(255,255,255,0.18)' : 'background: rgba(255,255,255,0.92); border: 1.5px solid rgba(255,255,255,0.7)'),
        knob: 'position: absolute; top: 3px; width: 27px; height: 27px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: left 0.2s ease; ' + (isDark ? 'left: 29px; background: #87a3a6; color: #080a0b' : 'left: 3px; background: #477176; color: #FFFFFF')
      }
    };
    // Long-lead and Highest-cost items: show the item's row in the table and flash it.
    // Filters are cleared first so the row is sure to be there.
    const locate = (name) => setState({ filter: 'All', q: '', highlight: '', flashItem: name, flashN: state.flashN + 1 });
    return { ...theme, ...info, groups, status, cats, top, longLead, filters, search, shownCount, shownTotal, seeAll, locate };
  }

export default function ProcurementPage({ fontClass = '', live = null, projects = [], currentId = null, initialQuery = '', highlight = '' }) {
  const [state, setRaw] = useState(() => ({ ...INITIAL_STATE, q: initialQuery, highlight }));
  const flashing = !!(state.highlight || state.flashItem);
  const setState = (patch) => setRaw((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  // Dark mode is the app-wide theme, shared with every other page.
  const [dark, setDark] = useTheme();
  const v = renderVals({ ...state, dark }, (patch) =>
    patch && typeof patch === 'object' && 'dark' in patch ? setDark(patch.dark) : setState(patch),
    live
  );
  // Flashed rows (from a To-do materials chip, or an item picked in a side panel): bring them
  // into view, and once the flash has played clear it, dropping ?wp= so a reload or Back
  // doesn't replay it.
  useEffect(() => {
    if (!flashing) return;
    // Centre the whole group of rows, not just the first one.
    const offset = () => {
      const rows = document.querySelectorAll('.bn-row-flash');
      if (!rows.length) return 0;
      const top = rows[0].getBoundingClientRect().top;
      const bottom = rows[rows.length - 1].getBoundingClientRect().bottom;
      return (top + bottom) / 2 - window.innerHeight / 2;
    };
    // Wait a beat so the router's own scroll on navigation has happened.
    const start = setTimeout(() => {
      window.scrollTo({ top: Math.max(0, window.scrollY + offset()), behavior: 'smooth' });
    }, 80);
    // If smooth scrolling didn't run (some embedded browsers), jump there instead.
    const jump = setTimeout(() => {
      if (Math.abs(offset()) > window.innerHeight / 4) window.scrollTo({ top: Math.max(0, window.scrollY + offset()) });
    }, 900);
    const done = setTimeout(() => {
      setRaw((s) => ({ ...s, highlight: '', flashItem: '' }));
      const url = new URL(window.location.href);
      if (url.searchParams.has('wp')) {
        url.searchParams.delete('wp');
        window.history.replaceState(window.history.state, '', url);
      }
    }, 4200);
    return () => { clearTimeout(start); clearTimeout(jump); clearTimeout(done); };
  }, [flashing, state.flashN]);
  return (
    <>
      <style href="bn-row-flash" precedence="default">{ROW_FLASH_CSS}</style>
      <div className={`bn-root ${v.themeClass} ${fontClass} min-h-[1560px] box-border p-[16px] flex flex-wrap gap-[24px] bg-[#f5f5f2] [background-image:radial-gradient(900px_640px_at_88%_780px,_rgba(242,226,210,0.55),_rgba(242,226,210,0)_70%),_linear-gradient(180deg,_#172a2c_0px,_#2b4a4e_200px,_#5f8689_380px,_#b3c9ca_560px,_#e6eeed_760px,_#f5f5f2_1000px)] text-[#14262A] [font-family:var(--bn-font-plex),_system-ui,_sans-serif] text-[13px] leading-[1.45] [font-variant-numeric:tabular-nums] bn-color-14262a`}>
        {/* ICON RAIL */}
        <aside className="rail-animate flex-[1_1_72px] box-border p-[14px_0] [border:1.5px_solid_rgba(255,255,255,0.4)] rounded-[40px] bg-[rgba(255,255,255,0.22)] [backdrop-filter:blur(16px)] [-webkit-backdrop-filter:blur(16px)] flex flex-col items-center gap-[12px] bn-background-ffffff38">
          <div className="w-[46px] h-[46px] rounded-[50%] [background:linear-gradient(160deg,_#87a3a6,_#375a5e)] [border:1.5px_solid_rgba(255,255,255,0.55)] box-border flex items-center justify-center text-[#FFFFFF] [font-family:var(--bn-font-alexandria),_sans-serif] font-bold text-[20px]" aria-label="Bunyan">
            <img className="h-[24px] w-[auto] block" src={LOGO_SRC} alt="Bunyan" />
          </div>
          <a className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.allProjects} aria-label="All projects">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M3 11l9-7 9 7v9H3z" />
            </svg>
          </a>
          <span className="w-[28px] h-[1.5px] bg-[#d6dfdf] bn-any-d6dfdf bn-background-d6dfdf" />
          <nav className="flex flex-wrap justify-center gap-[12px]" aria-label="Project pages">
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.dashboard} aria-label="Dashboard">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <rect x="3" y="3" width="8" height="8" rx="1" />
                <rect x="13" y="3" width="8" height="5" rx="1" />
                <rect x="13" y="10" width="8" height="11" rx="1" />
                <rect x="3" y="13" width="8" height="8" rx="1" />
              </svg>
            </Link>
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.todo} aria-label="To-do list">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1" />
              </svg>
            </Link>
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#1D3336] flex items-center justify-center text-[#FFFFFF] bn-background-1d3336" href={ROUTES.procurement} aria-label="Procurement" aria-current="page">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
              </svg>
            </Link>
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.schedule} aria-label="Schedule">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </svg>
            </Link>
            <a className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.chat} aria-label="Chat">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M4 5h16v11H9l-5 4z" />
              </svg>
            </a>
          </nav>
          <div className="[flex:1_1_auto]" />
          <a className="w-[44px] h-[44px] rounded-[50%] [border:1.5px_dashed_#8A8F92] bg-[#FFFFFF] box-border flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-ffffff bn-any-8a8f92" href={ROUTES.clientTimeline} download title="Download a progress PDF to share with the client" aria-label="Share client timeline">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
            </svg>
          </a>
          <a className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href="#" aria-label="Settings">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
            </svg>
          </a>
        </aside>
        {/* CONTENT */}
        <div className="flex-[999_1_560px] min-w-[0] flex flex-col gap-[18px] pt-[6px]">
          {/* top row */}
          <div className="flex flex-wrap items-center gap-[12px]">
            <label className="flex-[0_1_360px] flex items-center gap-[10px] p-[11px_18px] [border:1.5px_solid_rgba(255,255,255,0.7)] rounded-[999px] bg-[rgba(255,255,255,0.92)] bn-background-ffffffeb">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5F676A" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input className="[border:none] [outline:none] bg-[transparent] [font:inherit] w-[100%]" type="search" placeholder="Search items, specs, suppliers…" aria-label="Search items" value={v.search.q} onChange={v.search.setQ} />
            </label>
            <ProjectSwitcher name={v.projectName} projects={projects} currentId={currentId} page={ROUTES.procurement} className="flex items-center gap-[8px] p-[10px_16px] [border:1.5px_solid_rgba(255,255,255,0.7)] rounded-[999px] bg-[rgba(255,255,255,0.92)] [font:inherit] [color:inherit] cursor-pointer min-h-[44px] bn-background-ffffffeb" />
            <span className="[flex:1_1_auto]" />
            <button type="button" role="switch" aria-checked={v.dark} aria-label="Dark mode" onClick={v.toggleDark} {...sx(v.sw.track)}>
              <span {...sx(v.sw.knob)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={v.sw.icon} />
                </svg>
              </span>
            </button>
            {/* Downloads the open project's materials list (.xlsx) from src/app/procurement/export.
                With no backend the page shows sample data, so there is nothing real to export. */}
            <a className="bn-color-14262a bn-background-ffffff" href={live ? ROUTES.procurementExport : undefined} download={live ? true : undefined} aria-disabled={live ? undefined : true} title={live ? 'Download the materials list as an Excel file' : 'Start the backend to export the materials list'} style={{ "display": "flex", "alignItems": "center", "gap": "8px", "padding": "12px 20px", "border": "none", "borderRadius": "999px", "background": "#FFFFFF", "color": "#14262A", "boxShadow": "0 6px 18px rgba(23,42,44,0.18)", "font": "inherit", "fontWeight": "600", "cursor": live ? "pointer" : "not-allowed", "opacity": live ? 1 : 0.6, "minHeight": "46px", "boxSizing": "border-box", "textDecoration": "none" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
              Export to Excel
            </a>
            <span className="w-[46px] h-[46px] rounded-[50%] [border:1.5px_solid_rgba(255,255,255,0.7)] [background:linear-gradient(160deg,_#698f93,_#284346)] box-border flex items-center justify-center text-[#FFFFFF] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[14px]" aria-label="Signed in: Eng. Sara M." />
          </div>
          {/* greeting */}
          <div className="flex flex-col gap-[10px]">
            <p className="m-[0] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[40px] tracking-[-0.02em] leading-[1.15] text-[#FFFFFF]">
              Procurement.{' '}
              <span className="block mt-[10px] [font-family:var(--bn-font-plex),_sans-serif] text-[15px] font-normal tracking-[0] text-[rgba(255,255,255,0.84)]">
                Materials the AI listed and priced from the to-do list. Edit any price.
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="flex items-center gap-[5px] p-[4px_12px] rounded-[999px] bg-[rgba(255,255,255,0.16)] text-[#FFFFFF] [border:1px_solid_rgba(255,255,255,0.35)] text-[12px]">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M12 2l2.2 6.3L20 10.5l-5.8 2.2L12 19l-2.2-6.3L4 10.5l5.8-2.2z" />
                </svg>
                AI-written · from the to-do list
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                {v.projectLine}
              </span>
              <span className="text-[rgba(255,255,255,0.8)]">
                ·
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                Totals feed the Dashboard budget
              </span>
            </div>
          </div>
          {/* body */}
          <div className="flex flex-wrap gap-[20px] items-start">
            {/* MAIN COLUMN */}
            <div className="flex-[999_1_600px] min-w-[0] flex flex-col gap-[18px]">
              {/* Order status */}
              <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] p-[20px_24px] flex flex-col gap-[14px] bn-any-ffffff94" aria-label="Order status">
                <div className="flex flex-wrap items-center justify-between gap-[8px]">
                  <span className="flex items-center gap-[10px]">
                    <span className="w-[38px] h-[38px] [flex:0_0_auto] rounded-[50%] [background:linear-gradient(160deg,_#698f93,_#284346)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.35)] flex items-center justify-center text-[#FFFFFF]" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                        <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
                      </svg>
                    </span>
                    <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[20px] font-normal">
                      Order status
                    </span>
                  </span>
                  <span className="text-[12px] text-[#3A3F42] bn-color-3a3f42">
                    {v.count} items · SAR {v.totalLabel} total
                  </span>
                </div>
                <div className="flex gap-[3px] h-[28px]" role="img" aria-label="By value: delivered 35,955, ordered 10,982, to order 76,523">
                  {(v.status || []).map((st, i0) => (
                    <Fragment key={i0}>
                      <span {...sx(st.seg)} />
                    </Fragment>
                  ))}
                </div>
                <div className="grid [grid-template-columns:repeat(auto-fit,_minmax(180px,_1fr))] gap-[12px]">
                  {(v.status || []).map((st, i1) => (
                    <Fragment key={i1}>
                      <div className="flex flex-col gap-[4px] p-[12px_14px] [border:1.5px_solid_#d6dfdf] rounded-[16px] bn-any-d6dfdf">
                        <span className="flex items-center gap-[8px] text-[12px] text-[#3A3F42] bn-color-3a3f42">
                          <span {...sx(st.key)} />
                          {st.name}
                        </span>
                        <span className="flex items-baseline gap-[6px]">
                          <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[28px] font-normal leading-[1.1]">
                            {st.items}
                          </span>
                          <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                            items
                          </span>
                        </span>
                        <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                          {`SAR ${st.value} · ${st.pct} of total`}
                        </span>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </section>
              {/* filter chips */}
              <div className="flex flex-wrap items-center gap-[10px]">
                <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[20px] font-medium text-[#14262A] bn-color-14262a">
                  Items
                </span>
                <span className="min-w-[26px] h-[26px] p-[0_6px] box-border rounded-[999px] bg-[#1D3336] text-[#FFFFFF] flex items-center justify-center text-[12px] bn-background-1d3336" title={v.search.filtered ? `${v.shownCount} of ${v.count} shown` : undefined}>
                  {v.search.filtered ? v.shownCount : v.count}
                </span>
                {v.filters.map((c) => (
                  <Chip key={c.label} on={c.on} onClick={c.pick}>
                    {c.label === 'All' ? 'All' : `${c.label} ${c.count}`}
                  </Chip>
                ))}
                <span className="[flex:1_1_auto]" />
              </div>
              {/* table */}
              <section id="procurement-items" className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] overflow-hidden bn-any-ffffff94">
                {' '}
                <div className="overflow-x-auto">
                  {' '}
                  <div className="min-w-[960px]">
                    {' '}
                    <div className="sticky top-[0] z-[1] grid [grid-template-columns:minmax(190px,_1.5fr)_minmax(140px,_1.1fr)_56px_72px_132px_92px_126px_100px] gap-[0] p-[4px_16px] bg-[#e6eeee] [border-bottom:1.5px_solid_#d3d5d5] text-[12px] font-semibold text-[#3A3F42] bn-color-3a3f42 bn-background-e6eeee bn-any-d3d5d5 bn-any-e6eeee">
                      <span className="flex items-center p-[10px_8px_10px_0] box-border min-w-[0]">
                        Item & specification
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Linked task
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Unit
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Qty
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Unit price
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Line total
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Supplier
                      </span>
                      <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#d3dcdc] box-border min-w-[0] justify-end bn-any-d3dcdc">
                        Status
                      </span>
                    </div>
                    {' '}
                    {!v.groups.length ? <NoMatches onReset={v.search.reset} what="items" /> : null}
                    {(v.groups || []).map((g, i2) => (
                      <Fragment key={i2}>
                        {' '}
                        <div className="flex items-center gap-[10px] p-[11px_16px] bg-[#f2f6f6] [border-bottom:1px_solid_#e0e8e8] bn-background-f2f6f6 bn-any-e0e8e8">
                          <svg className="[transform:rotate(90deg)]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M9 6l6 6-6 6" />
                          </svg>
                          <span className="font-semibold">
                            {g.name}
                          </span>
                          <span className="p-[1px_9px] rounded-[999px] bg-[#dce7e8] text-[11px] bn-background-dce7e8">
                            {`${g.count} shown`}
                          </span>
                          <span className="[flex:1_1_auto]" />
                          <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                            Subtotal
                          </span>
                          <span className="font-semibold min-w-[70px] text-right">
                            {g.subtotal}
                          </span>
                        </div>
                        {' '}
                        {(g.rows || []).map((r) => (
                          <Fragment key={r.key}>
                            {' '}
                            <div {...sx(r.rowStyle, r.hl ? 'bn-row-flash' : '')}>
                              {' '}
                              <div className="flex items-center p-[10px_8px_10px_0] box-border min-w-[0]">
                                <span className="flex flex-col">
                                  <span className="font-semibold">
                                    {r.item}
                                  </span>
                                  <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                                    {r.spec}
                                  </span>
                                </span>
                              </div>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <Link className="text-[12px]" href={ROUTES.todo}>
                                  {r.task}
                                </Link>
                              </div>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <span className="text-[#3A3F42] bn-color-3a3f42">
                                  {r.unit}
                                </span>
                              </div>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <span>
                                  {r.qty}
                                </span>
                              </div>
                              {' '}
                              <span className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end gap-[5px] bn-any-e3eaea">
                                {r.est ? (
                                  <>
                                    <span className="p-[0_6px] [border:1px_dashed_#8A8F92] rounded-[999px] text-[10px] bn-any-8a8f92">
                                      est.
                                    </span>
                                  </>
                                ) : null}
                                {r.edited ? (
                                  <>
                                    <span className="p-[0_6px] bg-[#477176] text-[#FFFFFF] rounded-[999px] text-[10px]">
                                      edited
                                    </span>
                                  </>
                                ) : null}
                                <span {...sx(r.priceStyle)}>
                                  {r.price}
                                </span>
                              </span>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <span className="font-semibold">
                                  {r.total}
                                </span>
                              </div>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <span className="text-[#3A3F42] text-[12px] bn-color-3a3f42">
                                  {r.supplier}
                                </span>
                              </div>
                              {' '}
                              <div className="flex items-center p-[10px_8px] [border-left:1px_solid_#e3eaea] box-border min-w-[0] justify-end bn-any-e3eaea">
                                <span {...sx(r.statusStyle)}>
                                  {r.status}
                                </span>
                              </div>
                              {' '}
                            </div>
                            {' '}
                          </Fragment>
                        ))}
                        {' '}
                      </Fragment>
                    ))}
                    {' '}
                    <div className="flex flex-wrap items-center gap-[12px] p-[14px_16px] bg-[#e6eeee] [border-top:1.5px_solid_#d3d5d5] bn-background-e6eeee bn-any-d3d5d5 bn-any-e6eeee">
                      <span className="text-[#3A3F42] bn-color-3a3f42">
                        Showing {v.shown} of {v.count} items
                      </span>
                      <span className="[flex:1_1_auto]" />
                      <span className="flex items-center gap-[6px] text-[12px]">
                        <span className="w-[14px] h-[14px] rounded-[4px] [box-shadow:inset_4px_0_0_#b4443a] bg-[#fdf6f5] [border:1px_solid_#d3d5d5] bn-background-fdf6f5 bn-any-d3d5d5" />
                        Pushes project over budget
                      </span>
                      <span className="font-semibold">
                        {v.search.filtered ? `Shown SAR ${v.shownTotal} of ${v.totalLabel}` : `Total SAR ${v.totalLabel}`}
                      </span>
                    </div>
                    {' '}
                  </div>
                  {' '}
                </div>
                {' '}
              </section>
              <div className="text-[11px] tracking-[0.06em] uppercase text-[#3F4649] bn-color-3f4649">
                Click a unit price to edit · edited prices are marked · over-budget rows get a red left border in the colour pass
              </div>
            </div>
            {/* RIGHT COLUMN */}
            <div className="flex-[1_1_330px] min-w-[0] flex flex-col gap-[20px]">
              {/* Spend by category */}
              <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] p-[22px_24px] flex flex-col gap-[12px] bn-any-ffffff94">
                <div className="flex items-center gap-[10px]">
                  <span className="w-[38px] h-[38px] [flex:0_0_auto] rounded-[50%] [background:linear-gradient(160deg,_#698f93,_#284346)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.35)] flex items-center justify-center text-[#FFFFFF]" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                      <path d="M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z" />
                    </svg>
                  </span>
                  <span className="text-[#3F4649] bn-color-3f4649">
                    Spend by category
                  </span>
                </div>
                <div className="flex items-baseline gap-[6px]">
                  <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[32px] font-normal">
                    {v.totalLabel}
                  </span>
                  <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                    SAR
                  </span>
                </div>
                <div className="flex gap-[3px] h-[28px]">
                  {(v.cats || []).map((c, i4) => (
                    <Fragment key={i4}>
                      <span {...sx(c.seg)} />
                    </Fragment>
                  ))}
                </div>
                {(v.cats || []).map((c, i5) => (
                  <Fragment key={i5}>
                    <div className="flex items-center gap-[8px] text-[12px]">
                      <span {...sx(c.dot)} />
                      <span className="[flex:1_1_auto]">
                        {c.name}
                      </span>
                      <span className="font-semibold">
                        {c.value}
                      </span>
                    </div>
                  </Fragment>
                ))}
              </section>
              {/* Long-lead materials */}
              <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] p-[22px_24px] flex flex-col gap-[10px] bn-any-ffffff94">
                <div className="flex items-center justify-between">
                  <span className="text-[#3F4649] bn-color-3f4649">
                    Long-lead materials
                  </span>
                  <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                    order by
                  </span>
                </div>
                {(v.longLead || []).map((l, i6) => (
                  <Fragment key={i6}>
                    <button type="button" onClick={() => v.locate(l.name)} title="Show in the materials table" aria-label={`${l.name}, order by ${l.orderBy}. Show in the materials table`} className="flex items-center gap-[12px] p-[10px] [border:1.5px_solid_#d6dfdf] rounded-[16px] bn-any-d6dfdf w-full text-left cursor-pointer bg-transparent transition-colors hover:bg-[rgba(255,255,255,0.55)] hover:[border-color:#8a9ea0]">
                      <span className="w-[46px] h-[46px] [flex:0_0_auto] rounded-[12px] bg-[#e6eeee] flex items-center justify-center text-center text-[11px] leading-[1.2] font-semibold bn-background-e6eeee bn-any-e6eeee">
                        {l.orderBy}
                      </span>
                      <span className="[flex:1_1_auto] min-w-[0] flex flex-col">
                        <span className="font-medium">
                          {l.name}
                        </span>
                        <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                          {`${l.lead} lead · needed ${l.needed}`}
                        </span>
                      </span>
                      <span className="p-[2px_10px] rounded-[999px] text-[11px] font-semibold bg-[#f8efe6] text-[#96603a] whitespace-nowrap bn-background-f8efe6 bn-color-96603a">
                        To order
                      </span>
                    </button>
                  </Fragment>
                ))}
              </section>
              {/* Highest-cost items */}
              <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] p-[22px_24px] flex flex-col gap-[10px] bn-any-ffffff94">
                <div className="flex items-center justify-between">
                  <span className="text-[#3F4649] bn-color-3f4649">
                    Highest-cost items
                  </span>
                  <a className="text-[12px]" href="#procurement-items" onClick={v.seeAll}>
                    See all
                  </a>
                </div>
                {(v.top || []).map((t, i7) => (
                  <Fragment key={i7}>
                    <button type="button" onClick={() => v.locate(t.name)} title="Show in the materials table" aria-label={`${t.n}. ${t.name}, SAR ${t.value}. Show in the materials table`} className="flex items-center gap-[12px] p-[10px] [border:1.5px_solid_#d6dfdf] rounded-[16px] bn-any-d6dfdf w-full text-left cursor-pointer bg-transparent transition-colors hover:bg-[rgba(255,255,255,0.55)] hover:[border-color:#8a9ea0]">
                      <span className="w-[40px] h-[40px] [flex:0_0_auto] rounded-[12px] bg-[#e6eeee] flex items-center justify-center text-[12px] bn-background-e6eeee bn-any-e6eeee">
                        {t.n}
                      </span>
                      <span className="[flex:1_1_auto] min-w-[0] flex flex-col">
                        <span className="font-medium">
                          {t.name}
                        </span>
                        <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                          {t.phase}
                        </span>
                      </span>
                      <span className="font-semibold">
                        {t.value}
                      </span>
                    </button>
                  </Fragment>
                ))}
              </section>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
