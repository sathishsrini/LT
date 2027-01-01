import Tracker from '@/components/Tracker.jsx';
import { readInitialData } from '@/lib/loadData.server.js';

export const dynamic = 'force-dynamic';

export default function Home() {
  return <Tracker initialData={readInitialData()} />;
}
