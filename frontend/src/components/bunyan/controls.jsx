'use client';

// Small interactive pieces shared by the To-do, Procurement and Schedule pages:
// filter chips, a dropdown menu and the project switcher. Styles match the design's
// chips and go through sx(), so dark mode works through the same "bn-…" classes.

import { useEffect, useRef, useState } from 'react';
import { sx } from './sx';

export const chipStyle = (on) => on
  ? 'padding: 9px 18px; border: 1.5px solid #1D3336; border-radius: 999px; background: #1D3336; color: #FFFFFF; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 600; cursor: pointer; min-height: 40px'
  : 'padding: 9px 16px; border: 1.5px solid #BDBDB9; border-radius: 999px; background: #FFFFFF; font-family: inherit; font-size: inherit; line-height: inherit; font-weight: 400; cursor: pointer; min-height: 40px';

/** A filter chip: dark when selected, outlined otherwise. */
export function Chip({ on, onClick, children }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} {...sx(chipStyle(on))}>
      {children}
    </button>
  );
}

/** Open/close state for a menu that closes on an outside click or Escape. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return { open, setOpen, ref };
}

const menuStyle = (align) => 'position: absolute; top: calc(100% + 6px); ' + (align === 'right' ? 'right: 0; ' : 'left: 0; ')
  + 'z-index: 30; min-width: 220px; max-height: 340px; overflow-y: auto; padding: 6px; border-radius: 16px; background: #FFFFFF; border: 1.5px solid #d6dfdf; box-shadow: 0 18px 40px rgba(23,42,44,0.18); display: flex; flex-direction: column; gap: 2px; box-sizing: border-box; text-align: left';
const itemStyle = (on) => 'display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 8px 12px; border: none; border-radius: 10px; '
  + (on ? 'background: #f0f5f5; font-weight: 600; ' : 'background: transparent; font-weight: 400; ')
  + 'color: #14262A; font-family: inherit; line-height: inherit; font-size: 13px; text-align: left; cursor: pointer; white-space: nowrap; text-decoration: none';
const MENU_LABEL = 'padding: 6px 12px 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #5F676A';

/**
 * "Trade: All ▾" style dropdown. `options` is [{ value, label, count? }]; the first option
 * is the "show everything" choice, and the trigger looks selected when another one is picked.
 */
export function MenuSelect({ label, value, options, onChange, align = 'right' }) {
  const { open, setOpen, ref } = usePopover();
  const current = options.find((o) => o.value === value) ?? options[0];
  const filtered = current.value !== options[0].value;
  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} {...sx(chipStyle(filtered))}>
        {label}: {current.label} ▾
      </button>
      {open ? (
        <div role="listbox" aria-label={label} {...sx(menuStyle(align))}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === current.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              {...sx(itemStyle(o.value === current.value))}
            >
              <span>{o.label}</span>
              {o.count != null ? <span {...sx('font-size: 11px; color: #5F676A; font-weight: 400')}>{o.count}</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}

/**
 * The project-name pill in the page header: lists the backend's projects and opens the
 * chosen one on the same page (/projects/<id>/open?to=<page>), like the app header's switcher.
 */
export function ProjectSwitcher({ name, projects = [], currentId = null, page, className }) {
  const { open, setOpen, ref } = usePopover();
  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <button className={className} type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {name}{' '}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M7 10l5 5 5-5" />
        </svg>
      </button>
      {open ? (
        <div role="menu" aria-label="Projects" {...sx(menuStyle('left'))}>
          <span {...sx(MENU_LABEL)}>Your projects</span>
          {projects.length ? projects.map((p) => (
            <a
              key={p.id}
              role="menuitem"
              href={`/projects/${encodeURIComponent(p.id)}/open?to=${encodeURIComponent(page)}`}
              aria-current={p.id === currentId ? 'true' : undefined}
              {...sx(itemStyle(p.id === currentId))}
            >
              <span>{p.name}</span>
              {p.id === currentId ? <span aria-hidden="true">✓</span> : null}
            </a>
          )) : (
            <span {...sx('padding: 8px 12px; font-size: 13px; color: #5F676A')}>Start the backend to see your projects.</span>
          )}
          <span {...sx('height: 1px; margin: 4px 6px; background: #e0e8e8')} />
          <a role="menuitem" href="/projects/new" {...sx(itemStyle(false))}>New project…</a>
        </div>
      ) : null}
    </span>
  );
}

/** "No rows match" message for a filtered table. */
export function NoMatches({ onReset, what = 'items' }) {
  return (
    <div {...sx('display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 22px 18px; color: #3A3F42; background: #FFFFFF')}>
      <span>No {what} match these filters.</span>
      <button type="button" onClick={onReset} {...sx('padding: 4px 12px; border: 1.5px solid #BDBDB9; border-radius: 999px; background: #FFFFFF; font-family: inherit; line-height: inherit; font-size: 12px; cursor: pointer')}>
        Clear filters
      </button>
    </div>
  );
}

/** Case-insensitive "does any of these fields contain the search text". */
export function matches(query, ...fields) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => f != null && String(Array.isArray(f) ? f.join(' ') : f).toLowerCase().includes(q));
}
