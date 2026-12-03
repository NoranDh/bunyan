import TodoPage from '@/components/bunyan/TodoPage';
import { todoLive } from '@/lib/bunyan-live';
import { loadCurrentProject } from '@/lib/project';

export const metadata = { title: 'To-do list' };
export const dynamic = 'force-dynamic';

// The open project from the backend; if it can't be loaded the page shows the design's sample data.
export default async function Page() {
  const result = await loadCurrentProject();
  return <TodoPage live={result.ok ? todoLive(result.bundle) : null} />;
}
