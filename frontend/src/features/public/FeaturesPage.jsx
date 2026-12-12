import { Link } from 'react-router-dom';
import PublicNavbar from '@/components/layout/PublicNavbar';
import { ArrowRight, Scale, Target, Landmark, History, Download, Sparkles } from 'lucide-react';

const FEATURES = [
  {
    icon: Scale,
    title: 'Double-Entry Ledger Core',
    description:
      'Every transaction automatically records balanced debit and credit postings in PostgreSQL. Your books always sum to ₹0.00 across accounts.',
    tag: 'Ledger Engine',
  },
  {
    icon: Target,
    title: 'Smart Budgets & Burn Alerts',
    description:
      'Set monthly spending caps per category with early warning thresholds, daily burn-rate projections, and live header notifications.',
    tag: 'Budgeting',
  },
  {
    icon: Landmark,
    title: 'Multi-Account Wealth & Transfers',
    description:
      'Track Cash, Bank Accounts, Investments, and Credit Cards in one live balance sheet. Move funds between accounts without distorting spending KPIs.',
    tag: 'Net Worth',
  },
  {
    icon: History,
    title: 'Immutable Contra-Reversals',
    description:
      'Mistakes never destroy audit history. Removing a transaction posts a balanced reversing entry that zeroes balances while preserving your trail.',
    tag: 'Audit Trail',
  },
  {
    icon: Download,
    title: 'Indian Rupee Precision & CSV Export',
    description:
      'Native ₹1,00,000 numbering across backend and frontend, plus one-click CSV exports and instant filtering by type, category, or audit status.',
    tag: 'Reporting',
  },
  {
    icon: Sparkles,
    title: 'Virtual Threads & Idempotency',
    description:
      'Powered by Java Virtual Threads and Redis Lua idempotency keys so duplicate clicks or retries never create double charges.',
    tag: 'Performance',
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicNavbar />

      <main className="flex-1 px-6 py-16">
        <div className="max-w-[88rem] mx-auto space-y-16">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-white via-[#F6F3FD] to-[#E9E3FA] border border-[#E6E0F8] p-10 md:p-16">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5E52B2] mb-3">
              Platform Capabilities
            </p>
            <h1
              className="text-4xl md:text-6xl font-medium text-black leading-tight max-w-3xl mb-5"
              style={{ letterSpacing: '-0.04em' }}
            >
              Built like an institutional ledger. Designed for everyday wealth.
            </h1>
            <p className="text-black/70 text-lg max-w-2xl leading-relaxed mb-8">
              SpendWise combines true double-entry accounting with real-time burn alerts, multi-account
              transfers, and crisp financial analytics.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-3 bg-black text-white text-base font-medium pl-7 pr-2 py-2 rounded-full hover:bg-gray-800 transition-colors"
            >
              Start using SpendWise
              <span className="bg-white rounded-full p-2">
                <ArrowRight className="w-4 h-4 text-black" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="halo-card p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-11 w-11 rounded-2xl bg-[#EFEBF9] flex items-center justify-center">
                      <feat.icon className="h-5 w-5 text-[#5E52B2]" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F5F5F5] text-black/60">
                      {feat.tag}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-black" style={{ letterSpacing: '-0.02em' }}>
                    {feat.title}
                  </h2>
                  <p className="text-sm text-black/70 leading-relaxed">{feat.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#2B2644] text-white rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-3xl font-medium text-white" style={{ letterSpacing: '-0.03em' }}>
                Ready to see your finances in perfect balance?
              </h2>
              <p className="text-white/65 text-base">
                Create your free SpendWise account and inspect every debit and credit in real time.
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-3 bg-white text-black text-base font-medium pl-7 pr-2 py-2 rounded-full hover:bg-[#EFEBF9] transition-colors shrink-0"
            >
              Create Account
              <span className="bg-black rounded-full p-2">
                <ArrowRight className="w-4 h-4 text-white" />
              </span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
