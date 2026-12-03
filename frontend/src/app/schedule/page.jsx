import SchedulePage from '@/components/bunyan/SchedulePage';
import { scheduleLive } from '@/lib/bunyan-live';
import { loadCurrentProject } from '@/lib/project';

export const metadata = { title: 'Schedule' };
export const dynamic = 'force-dynamic';

// The open project from the backend; if it can't be loaded the page shows the design's sample data.
export default async function Page() {
  const result = await loadCurrentProject();
  return <SchedulePage live={result.ok ? scheduleLive(result.bundle) : null} />;
}
