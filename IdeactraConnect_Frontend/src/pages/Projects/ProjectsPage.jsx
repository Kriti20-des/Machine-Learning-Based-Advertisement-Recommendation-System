import PageShell from '../../components/PageShell';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ProjectsPage() {
  // Consume global app context safely
  const { isDark } = useApp();

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-300' : 'text-slate-800';

  return (
    <PageShell>
      <div className={`rounded-[32px] border p-8 shadow-md transition-colors duration-200 ${cardBgClass}`}>
        <h1 className="text-3xl font-semibold">Projects</h1>
        <p className={`mt-3 text-lg ${subTextClass}`}>
          Browse featured work, collaborations, and portfolio updates from your network.
        </p>
      </div>
    </PageShell>
  );
}