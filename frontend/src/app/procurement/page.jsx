import ProcurementPage from '@/components/bunyan/ProcurementPage';
import { procurementLive } from '@/lib/bunyan-live';
import { loadCurrentProject, projectChoices } from '@/lib/project';

export const metadata = { title: 'Procurement' };
export const dynamic = 'force-dynamic';

// The open project from the backend; if it can't be loaded the page shows the design's sample data.
// ?q= pre-fills the page's search box (the header search links here); ?wp= flashes the
// materials of one work package (the To-do materials chip links here).
export default async function Page({ searchParams }) {
  const [result, choices, params] = await Promise.all([loadCurrentProject(), projectChoices(), searchParams]);
  const q = typeof params?.q === 'string' ? params.q : '';
  const wp = typeof params?.wp === 'string' ? params.wp : '';
  return (
    <ProcurementPage
      key={`${q}|${wp}`}
      live={result.ok ? procurementLive(result.bundle) : null}
      projects={choices.projects}
      currentId={choices.currentId}
      initialQuery={q}
      highlight={wp}
    />
  );
}
