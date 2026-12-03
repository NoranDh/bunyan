'use client';

// SchedulePage — generated from the Bunyan design canvas (Schedule.dc.html).
// Every size, gap, radius and colour is copied 1:1 from the design.
// Light/dark colours that switch with the theme carry a "bn-…" class; the
// dark values live in styles/bunyan.css.

import { Fragment, useState } from 'react';
import Link from 'next/link';
import { sx } from './sx';
import { ROUTES } from './routes';
import { useTheme } from '@/lib/theme';
import { LOGO_SRC } from './assets';
import { matches, MenuSelect, NoMatches, ProjectSwitcher } from './controls';
import { ProgressEditor } from './progress-editor';

const INITIAL_STATE = { dark: false, crit: false, base: true, zoom: 'M', phase: 'All', q: '' };

// `live` (optional) is the open project from the backend, mapped in lib/bunyan-live.ts.
// Tasks then carry day numbers (day 0 = project start) instead of "MM-DD" strings.
function renderVals(state, setState, live) {
    const RH = 36;
    const START = live ? live.start : Date.UTC(2026, 5, 1), SPAN = live ? live.span : 334, TODAY = live ? live.start + live.today * 86400000 : Date.UTC(2026, 10, 8);
    const day = (s) => { if (typeof s === 'number') return s; const [m, d] = s.split('-').map(Number); return Math.round((Date.UTC(m >= 6 ? 2026 : 2027, m - 1, d) - START) / 86400000); };
    const pctX = (dd) => dd / SPAN * 100;
    const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const lab = (s) => { if (typeof s === 'number') { const dt = new Date(START + s * 86400000); return String(dt.getUTCDate()).padStart(2, '0') + ' ' + MN[dt.getUTCMonth()]; } const [m, d] = s.split('-').map(Number); return String(d).padStart(2, '0') + ' ' + MN[m - 1]; };
    const todayD = Math.round((TODAY - START) / 86400000);
    const P = ['Preparation','Site','Structure','MEP','Finishes','External'];
    const shade = ['#c2d3d4','#dce7e8','#c2d3d4','#dce7e8','#c2d3d4','#dce7e8'];
    const T = live ? live.tasks : [
      ['Site hoarding & signage',0,'06-01','06-04',100,'FH'],
      ['Site survey & setting out',0,'06-01','06-06',100,'SM'],
      ['Site clearance & excavation',1,'06-07','06-20',100,'FH'],
      ['Anti-termite treatment',1,'06-21','06-23',100,'FH'],
      ['Blinding concrete',1,'06-24','06-27',100,'KA'],
      ['Footings & neck columns',1,'06-28','07-18',100,'KA'],
      ['Foundation waterproofing',1,'07-19','07-25',100,'MR'],
      ['Backfill & compaction',1,'07-26','08-03',100,'FH'],
      ['Ground slab',1,'08-04','08-15',100,'KA',1],
      ['Ground floor columns',2,'08-16','08-29',100,'KA',1],
      ['First floor slab & beams',2,'08-30','09-26',100,'KA',1],
      ['First floor columns',2,'09-27','10-10',100,'KA',1],
      ['Roof slab & beams',2,'10-11','11-05',85,'KA',1,'10-11','10-28'],
      ['Staircase',2,'10-01','10-25',70,'KA',0,'10-01','10-20'],
      ['Ground floor blockwork',2,'09-10','10-20',100,'MR'],
      ['First floor blockwork',2,'10-21','11-25',55,'MR'],
      ['Parapet & roof blockwork',2,'11-26','12-08',0,'MR'],
      ['Electrical conduits · GF',3,'10-15','11-12',60,'SM'],
      ['Plumbing & drainage rough-in',3,'10-20','11-20',40,'SM'],
      ['Electrical conduits · FF',3,'11-20','12-15',0,'SM',1,'11-06','12-01'],
      ['HVAC ducting & drains',3,'12-01','12-28',0,'SM'],
      ['Internal plaster · GF',4,'12-01','12-31',0,'MR'],
      ['Internal plaster · FF',4,'12-16','01-15',0,'MR',1,'12-02','01-01'],
      ['External render',4,'01-05','02-05',0,'MR'],
      ['Wet-area waterproofing',4,'01-16','01-26',0,'MR',1],
      ['Floor & wall tiling',4,'01-27','02-28',0,'MR',1],
      ['Aluminium windows',4,'02-06','02-24',0,'SM'],
      ['Gypsum ceilings',4,'02-01','02-25',0,'MR'],
      ['Painting',4,'02-26','03-20',0,'MR'],
      ['Doors & joinery',4,'03-05','03-20',0,'SM'],
      ['Sanitary & electrical fixtures',4,'03-01','03-18',0,'SM',1],
      ['Snagging & testing',4,'03-19','03-28',0,'SM',1],
      ['Final handover',4,'03-29','03-31',0,'SM',1],
      ['Boundary wall',5,'12-10','01-15',0,'FH'],
      ['Driveway & paving',5,'02-15','03-10',0,'FH'],
      ['Landscaping',5,'03-05','03-25',0,'FH']
    ];
    const crit = state.crit, base = state.base;
    const grid = 'display: grid; grid-template-columns: 180px 80px 72px 72px 72px 72px 40px 60px 36px minmax(520px, 1fr); gap: 8px; align-items: center; padding: 0 16px; box-sizing: border-box; height: ' + RH + 'px; border-bottom: 1px solid #e6eeee; ';
    const rows = [];
    const group = (label, hint, dashed) => rows.push({
      isGroup: true, isTask: false, label: label, hint: hint,
      groupStyle: 'display: flex; align-items: center; gap: 12px; padding: 0 16px; box-sizing: border-box; height: ' + RH + 'px; border-bottom: 1px solid #e0e8e8; ' + (dashed ? 'background: #E6E6E3; box-shadow: inset 4px 0 0 #6B7275' : 'background: #f2f6f6')
    });
    // The Phase menu and the search box narrow the rows (and the critical-path arrows between them).
    const shownT = T.filter(([name, pi, , , , owner]) =>
      (state.phase === 'All' || P[pi] === state.phase) && matches(state.q, name, P[pi], owner));
    const filtering = state.phase !== 'All' || !!state.q.trim();
    group(filtering ? shownT.length + ' of ' + T.length + ' tasks' : T.length + ' tasks', 'Sorted by phase', false);
    const pos = {};
    const actualOverride = live ? {} : { 'Site clearance & excavation': ['06-07', '06-18'], 'Backfill & compaction': ['07-26', '08-01'], 'Ground floor blockwork': ['09-10', '10-17'], 'Roof slab & beams': ['10-14', null], 'Staircase': ['10-03', null] };
    shownT.forEach(([name, pi, s, e, pct, owner, isCrit, bs, be, id]) => {
      const act = actualOverride[name] || (pct === 100 ? [s, e] : pct > 0 ? [s, null] : [null, null]);
      const sd = day(s), ed = day(e) + 1;
      const overdue = ed <= todayD && pct < 100;
      const elapsed = sd < todayD && ed > todayD ? (todayD - sd) / (ed - sd) * 100 : 0;
      const atRisk = !overdue && elapsed > 0 && pct < elapsed - 15;
      const fade = crit && !isCrit ? 'opacity: 0.3; ' : '';
      let barStyle = 'position: absolute; top: 10px; height: 16px; border-radius: 999px; overflow: hidden; box-sizing: border-box; left: ' + pctX(sd).toFixed(2) + '%; width: ' + Math.max(0.6, pctX(ed - sd)).toFixed(2) + '%; ' + fade;
      if (overdue) barStyle += 'background: #b4443a';
      else if (atRisk) barStyle += 'background: #faf3e3; border: 1.5px dashed #8f6210';
      else barStyle += 'background: ' + shade[pi] + (crit && isCrit ? '; border: 2px solid #1D3336' : '');
      const fillStyle = overdue ? 'display: none' : 'display: block; height: 100%; width: ' + pct + '%; background: #477176';
      const flag = overdue ? 'Overdue' : atRisk ? 'At risk' : pct === 100 ? '✓' : '';
      pos[name] = { row: rows.length, sd, ed };
      rows.push({
        isGroup: false, isTask: true, name, phase: P[pi], owner, taskId: id ?? null, pct,
        startL: lab(s), endL: lab(e), aStartL: act[0] != null ? lab(act[0]) : '—', aEndL: act[1] != null ? lab(act[1]) : '—', dur: String(ed - sd), pctL: pct + '%',
        pctStyle: 'display: inline-block; padding: 1px 7px; border-radius: 999px; font-size: 11.5px; line-height: 1.4; white-space: nowrap; ' + (pct === 100 ? 'background: #ecf4ef; color: #3e7a57; font-weight: 600; border: 1px solid #3e7a57' : 'color: #1D3336; border: 1px solid #a7babb'),
        nameWeight: overdue ? 'font-weight: 600' : '',
        dateStyle: 'font-size: 12px; color: #1D3336',
        knob: 'position: absolute; top: -4px; left: calc(' + pct + '% - 6px); width: 12px; height: 12px; border-radius: 50%; background: #FFFFFF; border: 2px solid #1D3336; box-sizing: border-box',
        hasBar: true, noDates: false,
        showBase: base && !!bs,
        baseStyle: bs ? 'position: absolute; top: 6px; height: 24px; border-radius: 999px; border: 1.5px dashed #a7babb; box-sizing: border-box; left: ' + pctX(day(bs)).toFixed(2) + '%; width: ' + pctX(day(be) + 1 - day(bs)).toFixed(2) + '%' : '',
        barStyle, fillStyle, flag,
        flagStyle: 'position: absolute; top: ' + (pct === 100 && !overdue && !atRisk ? '6px; font-size: 15px; font-weight: 800; ' : '9px; font-size: 11px; font-weight: 700; ') + 'color: ' + (overdue ? '#b4443a' : atRisk ? '#8f6210' : '#3e7a57') + '; white-space: nowrap; left: calc(' + pctX(ed).toFixed(2) + '% + 6px); ' + fade,
        rowStyle: grid + (overdue ? 'background: #fdf6f5; box-shadow: inset 4px 0 0 #b4443a' : 'background: #FFFFFF')
      });
    });
    const chain = live ? live.chain : ['Ground slab','Ground floor columns','First floor slab & beams','First floor columns','Roof slab & beams','Electrical conduits · FF','Internal plaster · FF','Wet-area waterproofing','Floor & wall tiling','Sanitary & electrical fixtures','Snagging & testing','Final handover'];
    const X = (d) => (d / SPAN * 1000).toFixed(1);
    const arrows = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const a = pos[chain[i]], b = pos[chain[i + 1]];
      if (!a || !b) continue;
      const ya = a.row * RH + RH / 2, yb = b.row * RH + RH / 2;
      const xa = a.ed, xb = b.sd;
      const mid = Math.max(xa + 1.5, Math.min(xb - 1.5, xa + 3));
      arrows.push('M' + X(xa) + ' ' + ya + ' H' + X(mid) + ' V' + yb + ' H' + X(xb));
    }
    let mStarts = [0, 30, 61, 92, 122, 153, 183, 214, 245, 273, 304, 334];
    let mL = ['Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan 27','Feb','Mar','Apr'];
    let thisMonth = 5;
    if (live) {
      // Month columns from the project start to the end of the chart.
      mStarts = []; mL = [];
      const s0 = new Date(START);
      for (let k = 0; ; k++) {
        const m = Date.UTC(s0.getUTCFullYear(), s0.getUTCMonth() + k, 1);
        const d = Math.round((m - START) / 86400000);
        mStarts.push(Math.min(d, SPAN));
        if (d >= SPAN) break;
        const md = new Date(m);
        mL.push(MN[md.getUTCMonth()] + (md.getUTCMonth() === 0 ? ' ' + String(md.getUTCFullYear()).slice(2) : ''));
      }
      thisMonth = mStarts.findIndex((d, k) => todayD >= d && todayD < (mStarts[k + 1] ?? Infinity));
    }
    const months = mL.map((label, i) => ({ label, style: 'position: absolute; bottom: 13px; transform: translateX(-50%); font-size: 11px; color: #3A3F42; ' + (i === thisMonth ? 'font-weight: 600; ' : '') + 'left: ' + pctX((mStarts[i] + mStarts[i + 1]) / 2).toFixed(2) + '%' }));
    const monthLines = mStarts.slice(1, -1).map((d) => 'position: absolute; top: 0; bottom: 0; width: 1px; background: #e6eeee; left: ' + pctX(d).toFixed(2) + '%');
    const tx = pctX(todayD).toFixed(2);
    const pill = (on) => on
      ? 'display: flex; align-items: center; gap: 8px; padding: 9px 16px; border: 1.5px solid #1D3336; border-radius: 999px; background: #FFFFFF; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 600; cursor: pointer; min-height: 40px'
      : 'display: flex; align-items: center; gap: 8px; padding: 9px 16px; border: 1.5px solid #BDBDB9; border-radius: 999px; background: #FFFFFF; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 400; cursor: pointer; min-height: 40px';
    const knob = (on) => 'width: 26px; height: 14px; border-radius: 999px; box-sizing: border-box; display: inline-block; ' + (on ? 'background: #1D3336' : 'background: #FFFFFF; border: 1.5px solid #8A8F92');
    const seg = (on) => on
      ? 'padding: 6px 14px; border: none; border-radius: 999px; background: #1D3336; color: #FFFFFF; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 600; cursor: pointer; min-height: 32px'
      : 'padding: 6px 14px; border: none; border-radius: 999px; background: transparent; color: #1D3336; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 400; cursor: pointer; min-height: 32px';
    const chipS = (dark) => dark
      ? 'padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #fbedeb; color: #b4443a; white-space: nowrap'
      : 'padding: 3px 10px; border-radius: 999px; font-size: 11px; background: #dce7e8; white-space: nowrap';
    const K = live ? live.kpis : null;
    // Table footer: handover dates and task counts from the same data as the rows above.
    const counts = { done: 0, running: 0, overdue: 0, notStarted: 0 };
    let driver = null;
    T.forEach(([name, , , e, pct, , isCrit]) => {
      const overdue = day(e) + 1 <= todayD && pct < 100;
      if (pct >= 100) counts.done++;
      else if (overdue) { counts.overdue++; if (isCrit && !driver) driver = name; }
      else if (pct > 0) counts.running++;
      else counts.notStarted++;
    });
    const footer = K ? {
      planned: K.planned,
      forecast: K.forecast,
      chip: K.forecastLate ? K.forecastChip.replace('days', 'days late') : 'On plan',
      late: K.forecastLate,
      note: driver ? `Driven by ${driver} (overdue) on the critical path` : K.forecastLate ? 'Approved changes pushed the critical path' : 'Critical path on plan',
      counts: `${counts.done} done · ${counts.running} in progress · ${counts.overdue} overdue · ${counts.notStarted} not started`
    } : {
      planned: '31 Mar 2027', forecast: '14 Apr 2027', chip: '+14 days late', late: true,
      note: 'Driven by Roof slab & beams (overdue) on the critical path',
      counts: '13 done · 3 in progress · 2 overdue · 18 not started'
    };
    const kpis = K ? [
      { icon: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', label: 'Planned handover', value: K.planned, sub: 'baseline plan', chip: K.plannedChip, chipStyle: chipS(false) },
      { icon: 'M5 21V4h11l-2 4 2 4H5', label: 'Forecast handover', value: K.forecast, sub: 'from critical path', chip: K.forecastChip, chipStyle: chipS(K.forecastLate) },
      { icon: 'M4 20V10M10 20V4M16 20v-7M2 20h20', label: 'Overall complete', value: K.overall, sub: 'weighted by task', chip: K.overallChip, chipStyle: chipS(false) }
    ] : [
      { icon: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', label: 'Planned handover', value: '31 Mar 2027', sub: 'baseline plan', chip: '10 months', chipStyle: chipS(false) },
      { icon: 'M5 21V4h11l-2 4 2 4H5', label: 'Forecast handover', value: '14 Apr 2027', sub: 'from critical path', chip: '+14 days', chipStyle: chipS(true) },
      { icon: 'M4 20V10M10 20V4M16 20v-7M2 20h20', label: 'Overall complete', value: '42%', sub: 'weighted by task', chip: 'plan: 52%', chipStyle: chipS(false) }
    ];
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
      todayLabel: live ? live.todayLabel : '08 Nov 2026',
      count: T.length
    };
    const phaseOptions = [{ value: 'All', label: 'All' }, ...P.map((name, pi) => ({ value: name, label: name, count: T.filter((t) => t[1] === pi).length })).filter((o) => o.count)];
    const search = {
      q: state.q,
      setQ: (e) => setState({ q: e.target.value }),
      phase: state.phase,
      setPhase: (phase) => setState({ phase }),
      filtering,
      none: !shownT.length,
      reset: () => setState({ phase: 'All', q: '' })
    };
    return { ...theme, ...info, phaseOptions, search, footer,
      rows, months, monthLines, arrows, kpis,
      svgH: rows.length * RH,
      arrowW: crit ? 2 : 1,
      todayTag: 'position: absolute; top: 6px; transform: translateX(-50%); padding: 1px 8px; border-radius: 999px; background: #96603a; color: #FFFFFF; font-size: 10px; font-weight: 600; left: ' + tx + '%',
      todayLine: 'position: absolute; top: 0; bottom: 0; width: 2px; background: #96603a; left: ' + tx + '%',
      crit, base,
      critStyle: pill(crit), critKnob: knob(crit),
      baseStyle: pill(base), baseKnob: knob(base),
      zoomWStyle: seg(state.zoom === 'W'), zoomMStyle: seg(state.zoom === 'M'),
      zoomW: () => setState({ zoom: 'W' }), zoomM: () => setState({ zoom: 'M' }),
      toggleCrit: () => setState({ crit: !crit }),
      toggleBase: () => setState({ base: !base })
    };
  }

export default function SchedulePage({ fontClass = '', live = null, projects = [], currentId = null, initialQuery = '' }) {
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
      <div className={`bn-root ${v.themeClass} ${fontClass} min-h-[2080px] box-border p-[16px] flex flex-wrap gap-[24px] bg-[#f5f5f2] [background-image:radial-gradient(900px_640px_at_88%_780px,_rgba(242,226,210,0.55),_rgba(242,226,210,0)_70%),_linear-gradient(180deg,_#172a2c_0px,_#2b4a4e_200px,_#5f8689_380px,_#b3c9ca_560px,_#e6eeed_760px,_#f5f5f2_1000px)] text-[#14262A] [font-family:var(--bn-font-plex),_system-ui,_sans-serif] text-[13px] leading-[1.45] [font-variant-numeric:tabular-nums] bn-color-14262a`}>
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
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[#1D3336] bn-color-1d3336 bn-background-dce7e8" href={ROUTES.procurement} aria-label="Procurement">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10" />
              </svg>
            </Link>
            <Link className="w-[44px] h-[44px] rounded-[50%] bg-[#1D3336] flex items-center justify-center text-[#FFFFFF] bn-background-1d3336" href={ROUTES.schedule} aria-label="Schedule" aria-current="page">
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
              <input className="[border:none] [outline:none] bg-[transparent] [font:inherit] w-[100%]" type="search" placeholder="Search tasks, owners…" aria-label="Search schedule" value={v.search.q} onChange={v.search.setQ} />
            </label>
            <ProjectSwitcher name={v.projectName} projects={projects} currentId={currentId} page={ROUTES.schedule} className="flex items-center gap-[8px] p-[10px_16px] [border:1.5px_solid_rgba(255,255,255,0.7)] rounded-[999px] bg-[rgba(255,255,255,0.92)] [font:inherit] [color:inherit] cursor-pointer min-h-[44px] bn-background-ffffffeb" />
            <span className="[flex:1_1_auto]" />
            <button type="button" role="switch" aria-checked={v.dark} aria-label="Dark mode" onClick={v.toggleDark} {...sx(v.sw.track)}>
              <span {...sx(v.sw.knob)}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={v.sw.icon} />
                </svg>
              </span>
            </button>
            <span className="w-[46px] h-[46px] rounded-[50%] [border:1.5px_solid_rgba(255,255,255,0.7)] [background:linear-gradient(160deg,_#698f93,_#284346)] box-border flex items-center justify-center text-[#FFFFFF] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[14px]" aria-label="Signed in: Eng. Sara M." />
          </div>
          {/* greeting */}
          <div className="flex flex-col gap-[10px]">
            <p className="m-[0] [font-family:var(--bn-font-alexandria),_sans-serif] font-semibold text-[40px] tracking-[-0.02em] leading-[1.15] text-[#FFFFFF]">
              Schedule.{' '}
              <span className="block mt-[10px] [font-family:var(--bn-font-plex),_sans-serif] text-[15px] font-normal tracking-[0] text-[rgba(255,255,255,0.84)]">
                One row per approved task. Type dates and % done, the rest is calculated.
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-[8px]">
              <span className="p-[4px_12px] rounded-[999px] [border:1px_solid_rgba(255,255,255,0.4)] text-[#FFFFFF] text-[12px]">
                No AI on this page · entered by the office
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                {v.projectLine}
              </span>
              <span className="text-[rgba(255,255,255,0.8)]">
                ·
              </span>
              <span className="text-[12px] text-[rgba(255,255,255,0.8)]">
                Today · {v.todayLabel}
              </span>
            </div>
          </div>
          {/* KPI tiles */}
          <div className="grid [grid-template-columns:repeat(auto-fit,_minmax(220px,_1fr))] gap-[16px]">
            {(v.kpis || []).map((k, i0) => (
              <Fragment key={i0}>
                <div className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] p-[18px_20px] flex flex-col gap-[12px] bn-any-ffffff94">
                  <div className="flex items-center gap-[10px]">
                    <span className="w-[38px] h-[38px] [flex:0_0_auto] rounded-[50%] [background:linear-gradient(160deg,_#698f93,_#284346)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.35)] flex items-center justify-center text-[#FFFFFF]" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                        <path d={k.icon} />
                      </svg>
                    </span>
                    <span className="text-[#3A3F42] bn-color-3a3f42">
                      {k.label}
                    </span>
                  </div>
                  <span className="[font-family:var(--bn-font-alexandria),_sans-serif] font-normal text-[32px] tracking-[-0.01em] leading-[1.1]">
                    {k.value}
                  </span>
                  <div className="flex items-center justify-between gap-[8px]">
                    <span className="text-[12px] text-[#3F4649] bn-color-3f4649">
                      {k.sub}
                    </span>
                    <span {...sx(k.chipStyle)}>
                      {k.chip}
                    </span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
          {/* toolbar */}
          <div className="flex flex-wrap items-center gap-[10px]">
            <span className="[font-family:var(--bn-font-alexandria),_sans-serif] text-[20px] font-normal text-[#0F1C1E] bn-color-0f1c1e">
              Tasks
            </span>
            <span className="min-w-[26px] h-[26px] p-[0_6px] box-border rounded-[999px] bg-[#1D3336] text-[#FFFFFF] flex items-center justify-center text-[12px] bn-background-1d3336">
              {v.count}
            </span>
            <div className="flex p-[3px] [border:1.5px_solid_#BDBDB9] rounded-[999px] bg-[#FFFFFF] bn-background-ffffff bn-any-bdbdb9" role="group" aria-label="Zoom">
              <button type="button" onClick={v.zoomW} {...sx(v.zoomWStyle)}>
                Weeks
              </button>
              <button type="button" onClick={v.zoomM} {...sx(v.zoomMStyle)}>
                Months
              </button>
            </div>
            <button type="button" onClick={v.toggleCrit} aria-pressed={v.crit} {...sx(v.critStyle)}>
              <span {...sx(v.critKnob)} />
              Show critical path
            </button>
            <button type="button" onClick={v.toggleBase} aria-pressed={v.base} {...sx(v.baseStyle)}>
              <span {...sx(v.baseKnob)} />
              Baseline
            </button>
            <span className="[flex:1_1_auto]" />
            <MenuSelect label="Phase" value={v.search.phase} options={v.phaseOptions} onChange={v.search.setPhase} />
          </div>
          {/* legend */}
          <div className="flex flex-wrap gap-[8px_18px] text-[12px] text-[#0F1C1E] bn-color-0f1c1e">
            <span className="flex items-center gap-[6px]">
              <span className="w-[28px] h-[10px] rounded-[999px] [border:1.5px_dashed_#8f6210] bg-[#faf3e3] box-border bn-background-faf3e3" />
              At risk
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="w-[28px] h-[10px] rounded-[999px] bg-[#b4443a]" />
              Overdue
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="w-[28px] h-[10px] rounded-[999px] [border:1.5px_dashed_#8A8F92] box-border bn-any-8a8f92" />
              Baseline (original plan)
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="w-[2px] h-[14px] bg-[#96603a]" />
              Today
            </span>
          </div>
          {/* split view */}
          <section className="[background:linear-gradient(155deg,_rgba(255,255,255,0.58)_0%,_rgba(255,255,255,0.50)_100%)] [border:1px_solid_rgba(255,255,255,0.65)] rounded-[22px] [backdrop-filter:blur(22px)_saturate(150%)] [-webkit-backdrop-filter:blur(22px)_saturate(150%)] [box-shadow:inset_0_1px_0_rgba(255,255,255,0.85),_inset_0_-1px_0_rgba(255,255,255,0.25),_0_18px_40px_rgba(23,42,44,0.12)] overflow-hidden bn-any-ffffff94">
            {' '}
            <div className="overflow-x-auto">
              {' '}
              <div className="min-w-[1300px]">
                {' '}
                <div className="grid [grid-template-columns:180px_80px_72px_72px_72px_72px_40px_60px_36px_minmax(520px,_1fr)] gap-[8px] [align-items:end] p-[0_16px] h-[48px] bg-[#e6eeee] [border-bottom:1.5px_solid_#d3d5d5] text-[12px] font-semibold text-[#3A3F42] bn-color-3a3f42 bn-background-e6eeee bn-any-d3d5d5 bn-any-e6eeee">
                  <span className="pb-[13px]">
                    Task
                  </span>
                  <span className="pb-[13px]">
                    Phase
                  </span>
                  <span className="pb-[13px]">
                    Plan start
                  </span>
                  <span className="pb-[13px]">
                    Plan end
                  </span>
                  <span className="pb-[13px]">
                    Actual start
                  </span>
                  <span className="pb-[13px]">
                    Actual end
                  </span>
                  <span className="pb-[13px]">
                    Days
                  </span>
                  <span className="pb-[13px]">
                    % done
                  </span>
                  <span className="pb-[13px]">
                    Own.
                  </span>
                  <div className="relative h-[48px] font-normal">
                    {' '}
                    {(v.months || []).map((m, i1) => (
                      <Fragment key={i1}>
                        <span {...sx(m.style)}>
                          {m.label}
                        </span>
                      </Fragment>
                    ))}
                    {' '}
                    <span {...sx(v.todayTag)}>
                      Today
                    </span>
                    {' '}
                  </div>
                </div>
                {' '}
                <div className="relative">
                  {' '}
                  {v.search.none ? <NoMatches onReset={v.search.reset} what="tasks" /> : null}
                  {(v.rows || []).map((r, i2) => (
                    <Fragment key={i2}>
                      {' '}
                      {r.isGroup ? (
                        <>
                          {' '}
                          <div {...sx(r.groupStyle)}>
                            {' '}
                            <span className="font-semibold">
                              {r.label}
                            </span>
                            {' '}
                            <span className="text-[#3A3F42] text-[12px] bn-color-3a3f42">
                              {r.hint}
                            </span>
                            {' '}
                          </div>
                          {' '}
                        </>
                      ) : null}
                      {' '}
                      {r.isTask ? (
                        <>
                          {' '}
                          <div {...sx(r.rowStyle)}>
                            {' '}
                            <span {...sx(r.nameWeight, "whitespace-nowrap overflow-hidden [text-overflow:ellipsis]")}>
                              {r.name}
                            </span>
                            {' '}
                            <span className="text-[11px] text-[#3A3F42] whitespace-nowrap overflow-hidden [text-overflow:ellipsis] bn-color-3a3f42">
                              {r.phase}
                            </span>
                            {' '}
                            <span {...sx(r.dateStyle)}>
                              {r.startL}
                            </span>
                            {' '}
                            <span {...sx(r.dateStyle)}>
                              {r.endL}
                            </span>
                            {' '}
                            <span className="text-[12px] text-[#1D3336] bn-color-1d3336">
                              {r.aStartL}
                            </span>
                            {' '}
                            <span className="text-[12px] text-[#1D3336] bn-color-1d3336">
                              {r.aEndL}
                            </span>
                            {' '}
                            <span className="text-[#3A3F42] text-right bn-color-3a3f42">
                              {r.dur}
                            </span>
                            {' '}
                            <span className="flex items-center gap-[6px]">
                              <ProgressEditor projectId={live?.projectId} taskId={r.taskId} taskName={r.name} pct={r.pct} pillProps={sx(r.pctStyle)} />
                            </span>
                            {' '}
                            <span className="w-[26px] h-[26px] rounded-[50%] bg-[#dce7e8] flex items-center justify-center text-[10px] font-bold text-[#1D3336] bn-color-1d3336 bn-background-dce7e8">
                              {r.owner}
                            </span>
                            {' '}
                            <div className="relative h-[100%]">
                              {' '}
                              {r.showBase ? (
                                <>
                                  <span {...sx(r.baseStyle)} />
                                </>
                              ) : null}
                              {' '}
                              {r.hasBar ? (
                                <>
                                  {' '}
                                  <span {...sx(r.barStyle)}>
                                    <span {...sx(r.fillStyle)} />
                                  </span>
                                  {' '}
                                  <span {...sx(r.flagStyle)}>
                                    {r.flag}
                                  </span>
                                  {' '}
                                </>
                              ) : null}
                              {' '}
                              {r.noDates ? (
                                <>
                                  {' '}
                                  <span className="absolute left-[8px] top-[50%] [transform:translateY(-50%)] text-[12px] text-[#3A3F42] bn-color-3a3f42">
                                    Add start and end dates to place this task on the chart
                                  </span>
                                  {' '}
                                </>
                              ) : null}
                              {' '}
                            </div>
                            {' '}
                          </div>
                          {' '}
                        </>
                      ) : null}
                      {' '}
                    </Fragment>
                  ))}
                  {' '}
                  <div className="absolute top-[0] bottom-[0] left-[772px] right-[16px] pointer-events-none" aria-hidden="true">
                    {' '}
                    {(v.monthLines || []).map((l, i3) => (
                      <Fragment key={i3}>
                        <span {...sx(l)} />
                      </Fragment>
                    ))}
                    {' '}
                    <span {...sx(v.todayLine)} />
                    {' '}
                    <svg className="absolute [inset:0] w-[100%] h-[100%] overflow-visible" viewBox={`0 0 1000 ${v.svgH}`} preserveAspectRatio="none">
                      <defs>
                        <marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
                          <path d="M0 0L8 4L0 8z" fill="#1D3336" />
                        </marker>
                      </defs>
                      {(v.arrows || []).map((a, i4) => (
                        <Fragment key={i4}>
                          <path d={a} fill="none" stroke="#1D3336" strokeWidth={v.arrowW} vectorEffect="non-scaling-stroke" markerEnd="url(#arr)" />
                        </Fragment>
                      ))}
                    </svg>
                    {' '}
                  </div>
                  {' '}
                </div>
                {' '}
                <div className="flex flex-wrap items-center gap-[12px_28px] p-[16px] [border-top:1.5px_solid_#d3d5d5] bg-[#e6eeee] bn-background-e6eeee bn-any-d3d5d5 bn-any-e6eeee">
                  <span>
                    <span className="text-[#3A3F42] bn-color-3a3f42">
                      Planned handover
                    </span>
                    {' '}
                    <b>
                      {v.footer.planned}
                    </b>
                  </span>
                  <span>
                    <span className="text-[#3A3F42] bn-color-3a3f42">
                      Forecast handover
                    </span>
                    {' '}
                    <b>
                      {v.footer.forecast}
                    </b>
                  </span>
                  <span className={v.footer.late ? 'p-[4px_12px] rounded-[999px] bg-[#fbedeb] text-[#b4443a] font-semibold bn-background-fbedeb bn-color-b4443a' : 'p-[4px_12px] rounded-[999px] bg-[#ecf4ef] text-[#3e7a57] font-semibold bn-background-ecf4ef'}>
                    {v.footer.chip}
                  </span>
                  <span className="text-[#3A3F42] text-[12px] bn-color-3a3f42">
                    {v.footer.note}
                  </span>
                  <span className="[flex:1_1_auto]" />
                  <span className="text-[#3A3F42] text-[12px] bn-color-3a3f42">
                    {v.footer.counts}
                  </span>
                </div>
                {' '}
              </div>
              {' '}
            </div>
            {' '}
          </section>
          <div className="text-[11px] tracking-[0.06em] uppercase text-[#3F4649] bn-color-3f4649">
            Click a task’s % to update its progress · amounts and dates come from the backend
          </div>
        </div>
      </div>
    </>
  );
}
