'use client';

// TodoPage — generated from the Bunyan design canvas (Todo.dc.html).
// Every size, gap, radius and colour is copied 1:1 from the design.
// Light/dark colours that switch with the theme carry a "bn-…" class; the
// dark values live in styles/bunyan.css.

import { Fragment, useState } from 'react';
import Link from 'next/link';
import { sx } from './sx';
import { ROUTES } from './routes';
import { ApprovePlanButton } from './approve-plan-button';
import { useTheme } from '@/lib/theme';
import { LOGO_SRC } from './assets';
import { Chip, matches, MenuSelect, NoMatches, ProjectSwitcher } from './controls';

const INITIAL_STATE = { dark: false,
      open: { 'Structure': true, 'MEP': true, 'Finishes': true },
      sel: 'Wet-area waterproofing',
      filter: 'All', trade: 'All', q: '' };

// `live` (optional) is the open project from the backend, mapped in lib/bunyan-live.ts.
// Without it the page shows the design's sample data.
function renderVals(state, setState, live) {
    const AI = 'AI-written', ED = 'Edited', OF = 'Added by office';
    const data = live ? live.data : [
      ['Preparation', 1, [
        ['Site hoarding & signage', 'General', [], 2, OF, 'Temporary hoarding around the plot with project signboard.'],
        ['Site survey & setting out', 'Survey', [], 0, AI, 'Survey plot corners and set out grid lines and levels.']
      ]],
      ['Site', 14, [
        ['Site clearance & excavation', 'Earthworks', ['Setting out'], 1, AI, 'Clear the plot and excavate to footing level.'],
        ['Anti-termite treatment', 'Earthworks', ['Excavation'], 1, AI, 'Soil treatment before blinding.'],
        ['Blinding concrete', 'Concrete', ['Anti-termite'], 2, AI, 'Lean concrete under footings.'],
        ['Footings & neck columns', 'Concrete', ['Blinding'], 4, ED, 'Isolated footings with neck columns to ground beam level.'],
        ['Foundation waterproofing', 'Waterproofing', ['Footings'], 2, AI, 'Bituminous membrane on footings and neck columns.'],
        ['Backfill & compaction', 'Earthworks', ['Waterproofing'], 1, AI, 'Backfill in layers, compact to spec.'],
        ['Ground slab', 'Concrete', ['Backfill'], 3, AI, 'Slab on grade with mesh and polythene sheet.']
      ]],
      ['Structure', 33, [
        ['Ground floor columns', 'Concrete', ['Ground slab'], 3, AI, 'RC columns from ground slab to first floor.'],
        ['First floor slab & beams', 'Concrete', ['GF columns'], 4, ED, 'Solid slab with drop beams; span checked by engineer.'],
        ['First floor columns', 'Concrete', ['FF slab'], 3, AI, 'RC columns from first floor to roof.'],
        ['Roof slab & beams', 'Concrete', ['FF columns'], 4, AI, 'Roof slab with beams and upstands for parapet.'],
        ['Staircase', 'Concrete', ['GF columns'], 2, AI, 'Cast-in-place RC staircase, ground to roof.'],
        ['Ground floor blockwork', 'Masonry', ['FF slab'], 3, AI, '20 cm hollow blocks internal, insulated blocks external.'],
        ['First floor blockwork', 'Masonry', ['Roof slab'], 3, AI, 'Same block types as ground floor.'],
        ['Parapet & roof blockwork', 'Masonry', ['Roof slab'], 2, AI, 'Parapet walls and roof stair room.'],
        ['Roof insulation & screed', 'Waterproofing', ['Parapet'], 3, AI, 'Thermal insulation boards, membrane and screed to falls.']
      ]],
      ['MEP', 18, [
        ['Electrical conduits · ground floor', 'Electrical', ['GF blockwork'], 3, AI, 'Conduits and back boxes chased into blockwork.'],
        ['Plumbing & drainage rough-in', 'Plumbing', ['GF blockwork'], 4, ED, 'Supply and drainage pipes for 5 bathrooms, kitchen, laundry.'],
        ['Electrical conduits · first floor', 'Electrical', ['FF blockwork'], 2, AI, 'Conduits and back boxes, first floor.'],
        ['HVAC ducting & drains', 'HVAC', ['FF blockwork'], 2, AI, 'Split-unit sleeves, drains and copper runs.'],
        ['Water tank & pump installation', 'Plumbing', ['Roof slab'], 2, OF, 'Roof tank and booster pump; client asked at intake.']
      ]],
      ['Finishes', 28, [
        ['Internal plaster · ground floor', 'Plaster', ['MEP rough-in GF'], 2, AI, 'Two-coat cement plaster.'],
        ['Internal plaster · first floor', 'Plaster', ['MEP rough-in FF'], 2, AI, 'Two-coat cement plaster.'],
        ['External render', 'Plaster', ['Parapet'], 2, AI, 'External render with mesh at joints.'],
        ['Wet-area waterproofing', 'Waterproofing', ['Internal plaster'], 2, AI, 'Waterproof floors and lower walls of 5 bathrooms, kitchen and laundry before tiling.', true],
        ['Floor & wall tiling', 'Tiling', ['Wet-area waterproofing'], 3, AI, 'Porcelain 60×60 floors; ceramic wall tiles in wet areas.'],
        ['Aluminium windows', 'Aluminium', ['External render'], 1, ED, 'Double-glazed aluminium windows, about 95 m².'],
        ['Gypsum ceilings', 'Gypsum', ['MEP rough-in FF'], 2, AI, 'Suspended gypsum board ceilings in living areas.'],
        ['Painting', 'Painting', ['Gypsum ceilings'], 2, AI, 'Primer and two coats emulsion.'],
        ['Doors & joinery', 'Carpentry', ['Painting'], 2, AI, 'Interior doors, frames and ironmongery.'],
        ['Sanitary & electrical fixtures', 'MEP', ['Tiling'], 4, AI, 'Fit sanitaryware, switches, sockets and lights.'],
        ['Snagging & testing', 'General', ['All finishes'], 0, AI, 'Snag list, MEP testing and commissioning.'],
        ['Final handover', 'General', ['Snagging'], 0, AI, 'Keys, warranties and as-built documents to client.']
      ]],
      ['External', 6, [
        ['Boundary wall', 'Masonry', ['Ground slab'], 3, AI, 'Block boundary wall with render.'],
        ['Driveway & paving', 'Hardscape', ['Boundary wall'], 2, AI, 'Interlock pavers on compacted base.'],
        ['Landscaping', 'Landscape', ['Driveway'], 1, OF, 'Planting and irrigation points.']
      ]]
    ];
    const tagStyle = (tag) => tag === AI
      ? 'padding: 3px 10px; border-radius: 999px; font-size: 11px; background: #dce7e8; color: #284346; white-space: nowrap; justify-self: start; align-self: flex-start'
      : tag === ED
        ? 'padding: 2px 10px; border-radius: 999px; font-size: 11px; border: 1.5px solid #BDBDB9; white-space: nowrap; justify-self: start; align-self: flex-start'
        : 'padding: 2px 10px; border-radius: 999px; font-size: 11px; border: 1.5px solid #1D3336; font-weight: 600; white-space: nowrap; justify-self: start; align-self: flex-start';
    const tagText = (tag) => tag === AI ? '✦ AI-written' : tag;
    let selected = null;
    const phases = data.map(([name, share, tasks]) => {
      const open = !!state.open[name];
      return {
        name, share, count: tasks.length, open,
        chev: open ? 'transform: rotate(90deg)' : '',
        shareBar: 'display: block; height: 100%; width: ' + Math.min(100, share * 3) + '%; background: #5F676A',
        toggle: () => setState({ open: { ...state.open, [name]: !open } }),
        tasks: tasks.map(([tn, trade, deps, mats, tag, desc, decision, wp]) => {
          const sel = tn === state.sel;
          const t = {
            name: tn, trade, deps, mats, matsHref: wp && mats ? `${ROUTES.procurement}?wp=${encodeURIComponent(wp)}` : ROUTES.procurement, tag: tagText(tag), rawTag: tag, tagStyle: tagStyle(tag), desc, decision: !!decision, sel, phase: name,
            ok: true,
            rowStyle: 'padding: 11px 18px; border-top: 1px solid #e6eeee; ' + (sel ? 'background: #f0f5f5; box-shadow: inset 3px 0 0 #1D3336' : 'background: #FFFFFF'),
            pick: () => setState({ sel: tn })
          };
          if (sel) selected = t;
          return t;
        })
      };
    });
    const s = selected || (live ? phases.find((p) => p.tasks.length).tasks[0] : phases[4].tasks[0]);
    // Chips (All / Edited / Added by office), the Trade menu and the search box narrow the list.
    // While filtering, every phase with a match is shown open.
    const allTasks = phases.flatMap((p) => p.tasks);
    const tagFor = { Edited: ED, 'Added by office': OF };
    const keep = (t) => (state.filter === 'All' || t.rawTag === tagFor[state.filter])
      && (state.trade === 'All' || t.trade === state.trade)
      && matches(state.q, t.name, t.trade, t.deps, t.desc, t.phase);
    const filtering = state.filter !== 'All' || state.trade !== 'All' || !!state.q.trim();
    const shownPhases = phases.map((p) => {
      const tasks = p.tasks.filter(keep);
      const open = filtering || p.open;
      return { ...p, tasks, count: tasks.length, open, chev: open ? 'transform: rotate(90deg)' : '' };
    }).filter((p) => p.tasks.length);
    const editedCount = allTasks.filter((t) => t.rawTag === ED).length;
    const officeCount = allTasks.filter((t) => t.rawTag === OF).length;
    const filters = [
      { label: 'All', on: state.filter === 'All' },
      { label: 'Edited', count: editedCount, on: state.filter === 'Edited' },
      { label: 'Added by office', count: officeCount, on: state.filter === 'Added by office' }
    ].map((c) => ({ ...c, pick: () => setState({ filter: c.label }) }));
    const tradeNames = [...new Set(allTasks.map((t) => t.trade))];
    const trades = [{ value: 'All', label: 'All' }, ...tradeNames.map((n) => ({ value: n, label: n, count: allTasks.filter((t) => t.trade === n).length }))];
    const search = {
      q: state.q,
      setQ: (e) => setState({ q: e.target.value }),
      trade: state.trade,
      setTrade: (trade) => setState({ trade }),
      filtering,
      shown: shownPhases.reduce((n, p) => n + p.count, 0),
      reset: () => setState({ filter: 'All', trade: 'All', q: '' })
    };
    const why = live ? [
      { who: 'Engineer', text: live.brief },
      { who: '✦ Assistant', text: s.decision
        ? '“' + s.name + '” is a hold point: the engineer signs it off before the next step starts.'
        : '“' + s.name + '” is part of the ' + s.phase + ' phase of the baseline schedule.' }
    ] : s.decision ? [
      { who: 'Engineer', text: 'Bathrooms: 5 (4 en-suite + guest). Kitchen and laundry on ground floor. Mid-to-high finish throughout.' },
      { who: '✦ Assistant', text: 'For the wet areas, which waterproofing do you want: cementitious coating or a liquid PU membrane?' },
      { who: 'Engineer', text: 'Will confirm with the client this week.' }
    ] : [
      { who: 'Engineer', text: 'Two-storey villa, 400 m² built, RC frame, mid-to-high finish.' },
      { who: '✦ Assistant', text: 'I added “' + s.name + '” under ' + s.phase + ' because it is a standard step for this structure type.' }
    ];
    const sel = {
      ...s,
      depText: s.deps.length ? s.deps.join(', ') : 'None',
      why: why.map((w) => ({ ...w, style: w.who === 'Engineer'
        ? 'padding: 10px 14px; border-radius: 16px; background: #f0f5f5; margin-left: 24px'
        : 'padding: 10px 14px; border-radius: 16px; border: 1.5px solid #d6dfdf; margin-right: 24px' }))
    };
    const shades = ['#D3D3D0', '#BDBDB9', '#5F676A', '#698f93', '#3A3F42', '#d3d5d5', '#1D3336', '#8A8F92', '#dce7e8'];
    const shareSegs = data.map(([name, share], i) => ({ name, share, style: 'flex: ' + share + ' 1 0; min-width: 6px; border-radius: 6px; background: ' + shades[i] }));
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
    const info = {
      projectName: live ? live.projectName : 'Al-Narjis Villa',
      projectLine: live ? live.projectLine : 'Al-Narjis Villa · Client · A. Al-Harbi',
      sourceLabel: live ? live.sourceLabel : 'AI-written · last generated 2 hours ago',
      count: live ? live.count : 38,
      editedCount,
      officeCount
    };
    return { ...theme, ...info, phases: shownPhases, sel, shareSegs, filters, trades, search };
  }

export default function TodoPage({ fontClass = '', live = null, projects = [], currentId = null, initialQuery = '' }) {
  const [state, setRaw] = useState(() => ({ ...INITIAL_STATE, q: initialQuery }));
  const setState = (patch) => setRaw((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  // Dark mode is the app-wide theme, shared with every other page.
  const [dark, setDark] = useTheme();
  const v = renderVals({ ...state, dark }, (patch) =>
    patch && typeof patch === 'object' && 'dark' in patch ? setDark(patch.dark) : setState(patch),
    live
  );
  return (
    <>
      <div className={`bn-root ${v.themeClass} ${fontClass} min-h-[1760px] box-border p-[16px] flex flex-wrap gap-[24px] bg-[#f5f5f2] [background-image:radial-gradient(900px_640px_at_88%_780px,_rgba(242,226,210,0.55),_rgba(242,226,210,0)_70%),_linear-gradient(180deg,_#172a2c_0px,_#2b4a4e_200px,_#5f8689_380px,_#b3c9ca_560px,_#e6eeed_760px,_#f5f5f2_1000px)] text-[#14262A] [font-family:var(--bn-font-plex),_system-ui,_sans-serif] text-[13px] leading-[1.45] [font-variant-numeric:tabular-nums] bn-color-14262a`}>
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
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#1D3336] flex items-center justify-center text-[#FFFFFF] bn-background-1d3336" href={ROUTES.todo} aria-label="To-do list" aria-current="page">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1" />
              </svg>
            </Link>
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.procurement} aria-label="Procurement">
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
              <input className="[border:none] [outline:none] bg-[transparent] [font:inherit] w-[100%]" type="search" placeholder="Search tasks, trades…" aria-label="Search tasks" value={v.search.q} onChange={v.search.setQ} />
            </label>
            <ProjectSwitcher name={v.projectName} projects={projects} currentId={currentId} page={ROUTES.todo} className="flex items-center gap-[8px] p-[10px_16px] [border:1.5px_solid_rgba(255,255,255,0.7)] rounded-[999px] bg-[rgba(255,255,255,0.92)] [font:inherit] [color:inherit] cursor-pointer min-h-[44px] bn-background-ffffffeb" />
            <span className="[flex:1_1_auto]" />
            <button type="button" role="switch" aria-checked={v.dark} aria-label="Dark mode" onClick={v.toggleDark} {...sx(v.sw.track)}>
              <span {...sx(v.sw.knob)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={v.sw.icon} />
                </svg>
              </span>
            </button>
            <ApprovePlanButton projectId={live?.projectId} budgetStatus={live?.budgetStatus} count={v.count} href={ROUTES.schedule} className="flex items-center p-[12px_20px] rounded-[999px] bg-[#FFFFFF] text-[#14262A] [box-shadow:0_6px_18px_rgba(23,42,44,0.18)] no-underline font-semibold min-h-[46px] box-border bn-color-14262a bn-background-ffffff" />
            <span className="w-[46px] h-[46px] rounded-[50%] [border:1.5px_solid_rgba(255,255,255,0.7)] [background:linear-gradient(160deg,_#698f93,_#284346)] box-border flex items-center justify-center text-[#FFFFFF] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[14px]" aria-label="Signed in: Eng. Sara M." />
          </div>
          {/* greeting */}
          <div className="flex flex-col gap-[10px]">
            <p className="m-[0] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[40px] tracking-[-0.02em] leading-[1.15] text-[#FFFFFF]">
              To-do list.{' '}
              <span className="block mt-[10px] [font-family:var(--bn-font-plex),_sans-serif] text-[15px] font-normal tracking-[0] text-[rgba(255,255,255,0.84)]">
                Written by the AI from the intake chat. Review, edit, approve.
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="flex items-center gap-[5px] p-[4px_12px] rounded-[999px] bg-[rgba(255,255,255,0.16)] text-[#FFFFFF] [border:1px_solid_rgba(255,255,255,0.35)] text-[12px]">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <path d="M12 2l2.2 6.3L20 10.5l-5.8 2.2L12 19l-2.2-6.3L4 10.5l5.8-2.2z" />
                </svg>
                {v.sourceLabel}
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                {v.projectLine}
              </span>
              <span className="text-[rgba(255,255,255,0.8)]">
                ·
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                Approved tasks become Schedule rows
              </span>
            </div>
          </div>
          {/* body */}
          <div className="flex flex-wrap gap-[20px] items-start">
            {/* MAIN COLUMN */}
            <div className="flex-[999_1_600px] min-w-[0] flex flex-col gap-[16px]">
              {/* filter chips */}
              <div className="flex flex-wrap items-center gap-[10px]">
                <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[20px] font-medium text-[#FFFFFF] [text-shadow:0_1px_2px_rgba(20,38,42,0.35)]">
                  Tasks
                </span>
                <span className="min-w-[26px] h-[26px] p-[0_6px] box-border rounded-[999px] bg-[#1D3336] text-[#FFFFFF] flex items-center justify-center text-[12px] bn-background-1d3336" title={v.search.filtering ? `${v.search.shown} of ${v.count} shown` : undefined}>
                  {v.search.filtering ? v.search.shown : v.count}
                </span>
                {v.filters.map((c) => (
                  <Chip key={c.label} on={c.on} onClick={c.pick}>
                    {c.count == null ? c.label : `${c.label} ${c.count}`}
                  </Chip>
                ))}
                <span className="[flex:1_1_auto]" />
                <MenuSelect label="Trade" value={v.search.trade} options={v.trades} onChange={v.search.setTrade} />
              </div>
              {/* table card */}
              <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] overflow-hidden bn-any-ffffff94">
                {' '}
                <div className="overflow-x-auto">
                  {' '}
                  <div className="min-w-[860px]">
                    {' '}
                    <div className="grid [grid-template-columns:18px_22px_minmax(0,_1fr)_120px_110px_180px_80px_64px] gap-[10px] items-center p-[14px_18px] bg-[#e6eeee] [border-bottom:1.5px_solid_#d3d5d5] text-[12px] font-semibold text-[#3A3F42] bn-color-3a3f42 bn-background-e6eeee bn-any-d3d5d5 bn-any-e6eeee">
                      <span />
                      <span />
                      <span>
                        Task
                      </span>
                      <span>
                        Phase
                      </span>
                      <span>
                        Trade
                      </span>
                      <span>
                        Depends on
                      </span>
                      <span>
                        Materials
                      </span>
                      <span />
                    </div>
                    {' '}
                    {!v.phases.length ? <NoMatches onReset={v.search.reset} what="tasks" /> : null}
                    {(v.phases || []).map((p, i0) => (
                      <Fragment key={i0}>
                        {' '}
                        <div className="[border-bottom:1px_solid_#e0e8e8] bn-any-e0e8e8">
                          {' '}
                          <button className="w-[100%] flex items-center gap-[12px] p-[14px_18px] [border:none] bg-[#eaf1f1] [font:inherit] [color:inherit] text-left cursor-pointer bn-background-eaf1f1" type="button" onClick={p.toggle} aria-expanded={p.open}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" {...sx(p.chev)}>
                              <path d="M9 6l6 6-6 6" />
                            </svg>
                            <span className="font-semibold text-[14px]">
                              {p.name}
                            </span>
                            <span className="p-[2px_10px] rounded-[999px] bg-[#FFFFFF] text-[11px] bn-background-ffffff">
                              {`${p.count} tasks`}
                            </span>
                            <span className="[flex:1_1_auto]" />
                            <span className="text-[12px] text-[#3A3F42] bn-color-3a3f42">
                              {`${p.share}% of budget`}
                            </span>
                            <span className="w-[80px] h-[6px] rounded-[999px] bg-[#FFFFFF] overflow-hidden bn-background-ffffff">
                              <span {...sx(p.shareBar)} />
                            </span>
                          </button>
                          {' '}
                          {p.open ? (
                            <>
                              {' '}
                              {(p.tasks || []).map((t, i1) => (
                                <Fragment key={i1}>
                                  {' '}
                                  <div {...sx(t.rowStyle)}>
                                    {' '}
                                    <div className="grid [grid-template-columns:18px_22px_minmax(0,_1fr)_120px_110px_180px_80px_64px] gap-[10px] items-center">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#A8ADB0" aria-hidden="true">
                                        <circle cx="9" cy="6" r="1.6" />
                                        <circle cx="15" cy="6" r="1.6" />
                                        <circle cx="9" cy="12" r="1.6" />
                                        <circle cx="15" cy="12" r="1.6" />
                                        <circle cx="9" cy="18" r="1.6" />
                                        <circle cx="15" cy="18" r="1.6" />
                                      </svg>
                                      <input className="w-[16px] h-[16px] [accent-color:#1D3336] bn-color-1d3336" type="checkbox" checked={t.ok} aria-label="Approve task" readOnly />
                                      <button className="[border:none] [background:none] p-[0] [font:inherit] [color:inherit] text-left cursor-pointer flex flex-wrap items-center gap-[8px]" type="button" onClick={t.pick}>
                                        <span className="font-medium">
                                          {t.name}
                                        </span>
                                      </button>
                                      <span className="text-[#3A3F42] bn-color-3a3f42">
                                        {t.phase}
                                      </span>
                                      <span className="text-[#3A3F42] bn-color-3a3f42">
                                        {t.trade}
                                      </span>
                                      <span className="flex flex-wrap gap-[4px]">
                                        {(t.deps || []).map((d, i2) => (
                                          <Fragment key={i2}>
                                            <span className="p-[1px_9px] rounded-[999px] bg-[#f0f5f5] [border:1px_solid_#d3dcdc] text-[11px] text-[#3A3F42] whitespace-nowrap bn-color-3a3f42 bn-background-f0f5f5 bn-any-d3dcdc">
                                              {`after: ${d}`}
                                            </span>
                                          </Fragment>
                                        ))}
                                      </span>
                                      <Link className="[justify-self:start] inline-flex items-center gap-[6px] p-[3px_10px] [border:1.5px_solid_#d6dfdf] rounded-[999px] text-[12px] no-underline text-[#1D3336] whitespace-nowrap bn-color-1d3336 bn-any-d6dfdf" href={t.matsHref} aria-label={`${t.mats} linked materials, open in Procurement`}>
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                          <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
                                        </svg>
                                        {t.mats}
                                      </Link>
                                      <button className="bn-color-1d3336 bn-background-ffffff bn-any-bdbdb9" type="button" aria-label="Modify task" style={{ "justifySelf": "end", "display": "inline-flex", "alignItems": "center", "gap": "5px", "padding": "4px 10px", "border": "1.5px solid #BDBDB9", "borderRadius": "999px", "background": "#FFFFFF", "font": "inherit", "fontSize": "12px", "color": "#1D3336", "cursor": "pointer" }}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                          <path d="M4 20h4L19 9l-4-4L4 16z" />
                                        </svg>
                                        Edit
                                      </button>
                                    </div>
                                    {' '}
                                    {t.sel ? (
                                      <>
                                        {' '}
                                        <div className="m-[8px_0_2px_50px] flex flex-col gap-[8px]">
                                          <span className="text-[#3A3F42] bn-color-3a3f42">
                                            {t.desc}
                                          </span>
                                        </div>
                                        {' '}
                                      </>
                                    ) : null}
                                    {' '}
                                  </div>
                                  {' '}
                                </Fragment>
                              ))}
                              {' '}
                              <button className="flex items-center gap-[8px] m-[2px_18px_14px_50px] p-[8px_14px] [border:1.5px_dashed_#BDBDB9] rounded-[999px] bg-[#FFFFFF] [font:inherit] text-[#3A3F42] cursor-pointer bn-color-3a3f42 bn-background-ffffff bn-any-bdbdb9" type="button">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <path d="M12 5v14M5 12h14" />
                                </svg>
                                {`Add task to ${p.name}`}
                              </button>
                              {' '}
                            </>
                          ) : null}
                          {' '}
                        </div>
                        {' '}
                      </Fragment>
                    ))}
                    {' '}
                  </div>
                  {' '}
                </div>
                {' '}
              </section>
              <div className="text-[11px] tracking-[0.06em] uppercase text-[#3F4649] bn-color-3f4649">
                Click a task to expand it · click any text to edit inline · drag the handle to reorder
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
