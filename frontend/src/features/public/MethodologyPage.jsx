import { Link } from 'react-router-dom';
import PublicNavbar from '@/components/layout/PublicNavbar';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

const JOURNAL_EXAMPLES = [
  {
    title: '1. Recording an Expense',
    subtitle: '₹1,200 dinner paid via Bank Account',
    lines: [
      { account: 'Expense: Food & Dining', type: 'EXPENSE', amount: '+₹1,200.00', positive: true },
      { account: 'Asset: Bank Account', type: 'ASSET', amount: '-₹1,200.00', positive: false },
    ],
  },
  {
    title: '2. Receiving Monthly Salary',
    subtitle: '₹85,000 credited to Bank Account',
    lines: [
      { account: 'Asset: Bank Account', type: 'ASSET', amount: '+₹85,000.00', positive: true },
      { account: 'Income: Salary', type: 'INCOME', amount: '-₹85,000.00', positive: false },
    ],
  },
  {
    title: '3. Moving Wealth to Investments',
    subtitle: '₹15,000 transfer does not inflate Expenses',
    lines: [
      { account: 'Asset: Investments', type: 'ASSET', amount: '+₹15,000.00', positive: true },
      { account: 'Asset: Bank Account', type: 'ASSET', amount: '-₹15,000.00', positive: false },
    ],
  },
  {
    title: '4. Correcting via Contra-Reversal',
    subtitle: 'Zeroes out an entry without deleting history',
    lines: [
      { account: 'Asset: Bank Account', type: 'ASSET', amount: '+₹1,200.00', positive: true },
      { account: 'Expense: Food & Dining', type: 'EXPENSE', amount: '-₹1,200.00', positive: false },
    ],
  },
];

export default function MethodologyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicNavbar />

      <main className="flex-1 px-6 py-16">
        <div className="max-w-[88rem] mx-auto space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#5E52B2] mb-3">
                Accounting Methodology
              </p>
              <h1
                className="text-4xl md:text-6xl font-medium text-black leading-tight"
                style={{ letterSpacing: '-0.04em' }}
              >
                Every rupee has a source and a destination.
              </h1>
            </div>
            <p className="text-black/70 text-lg leading-relaxed">
              Most personal finance apps store a single +/- number in a table row — making it easy for
              totals to drift or transfers to look like expenses. SpendWise enforces true double-entry
              bookkeeping under the hood while keeping the interface effortless.
            </p>
          </div>

          {/* Core Invariant Banner */}
          <div className="bg-[#2B2644] text-white rounded-3xl p-8 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#97FBD1]">
                <CheckCircle2 className="h-4 w-4" /> Zero-Sum Database Invariant
              </div>
              <h2 className="text-2xl md:text-3xl font-medium text-white" style={{ letterSpacing: '-0.02em' }}>
                SUM(journal_lines.amount) = ₹0.00 per entry
              </h2>
              <p className="text-white/65 text-sm md:text-base max-w-xl">
                Enforced at both the application layer and PostgreSQL commit time via a deferrable
                constraint trigger, ensuring your Assets minus Liabilities always match your true Net Worth.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-6 font-mono text-sm space-y-2">
              <div className="flex justify-between text-white/70">
                <span>Net Worth</span>
                <span className="text-white font-bold">Assets − Liabilities</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Cash Flow</span>
                <span className="text-[#97FBD1] font-bold">Income − Expense</span>
              </div>
              <div className="flex justify-between text-white/70">
                <span>Transfers</span>
                <span className="text-[#C4BBF5] font-bold">Asset ⇄ Asset / Debt</span>
              </div>
            </div>
          </div>

          {/* Journal Examples Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {JOURNAL_EXAMPLES.map((ex) => (
              <div key={ex.title} className="halo-card p-7 space-y-5">
                <div>
                  <h3 className="text-xl font-semibold text-black">{ex.title}</h3>
                  <p className="text-sm text-black/60 mt-0.5">{ex.subtitle}</p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-[#E5E5E5]">
                      {ex.lines.map((line, idx) => (
                        <tr key={idx}>
                          <td className="py-3 px-4 font-medium text-black">{line.account}</td>
                          <td className="py-3 px-4 text-xs text-black/50">{line.type}</td>
                          <td
                            className={`py-3 px-4 text-right font-mono font-semibold ${
                              line.positive ? 'text-[#00d97e]' : 'text-black'
                            }`}
                          >
                            {line.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#F4F0FC] text-[#2B2644] font-mono">
                  <span>Commit Check</span>
                  <span className="font-bold">SUM = ₹0.00 ✓</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <Link
              to="/register"
              className="inline-flex items-center gap-3 bg-black text-white text-base font-medium pl-8 pr-2 py-2.5 rounded-full hover:bg-gray-800 transition-colors"
            >
              Try the live ledger
              <span className="bg-white rounded-full p-2">
                <ArrowRight className="w-4 h-4 text-black" />
              </span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
