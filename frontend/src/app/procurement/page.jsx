import ProcurementPage from '@/components/bunyan/ProcurementPage';
import { procurementLive } from '@/lib/bunyan-live';
import { loadCurrentProject } from '@/lib/project';

export const metadata = { title: 'Procurement' };
export const dynamic = 'force-dynamic';

// The open project from the backend; if it can't be loaded the page shows the design's sample data.
export default async function Page() {
  const result = await loadCurrentProject();
  return <ProcurementPage live={result.ok ? procurementLive(result.bundle) : null} />;
}
