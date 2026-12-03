import SchedulePage from '@/components/bunyan/SchedulePage';
import { scheduleLive } from '@/lib/bunyan-live';
import { loadCurrentProject, projectChoices } from '@/lib/project';

export const metadata = { title: 'Schedule' };
export const dynamic = 'force-dynamic';

// The open project from the backend; if it can't be loaded the page shows the design's sample data.
// ?q= pre-fills the page's search box (the header search links here).
export default async function Page({ searchParams }) {
  const [result, choices, params] = await Promise.all([loadCurrentProject(), projectChoices(), searchParams]);
  const q = typeof params?.q === 'string' ? params.q : '';
  return (
    <SchedulePage
      key={q}
      live={result.ok ? scheduleLive(result.bundle) : null}
      projects={choices.projects}
      currentId={choices.currentId}
      initialQuery={q}
    />
  );
}
