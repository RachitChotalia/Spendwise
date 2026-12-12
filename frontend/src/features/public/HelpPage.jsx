import { useState } from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Input } from '@/components/ui/input';
import { Search, ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I remove a transaction if I made a mistake?',
    a: 'Open Payments, locate the entry, and click the trash icon. Because SpendWise uses an immutable double-entry ledger, removing an entry posts an offsetting contra-entry so your balances, budgets, and KPIs update immediately while preserving your audit history. Toggle "Show Reversed Entries" anytime to inspect voided pairs.',
  },
  {
    q: 'What happens to past transactions when I remove a category?',
    a: 'If a category has no transactions, SpendWise permanently deletes it. If historical transactions already reference it, SpendWise safely archives the category so it disappears from your active list and dropdowns without altering past immutable journal entries.',
  },
  {
    q: 'How do Smart Budgets calculate projected month-end spend?',
    a: 'SpendWise divides your current month-to-date category spend by the number of days elapsed in the month and multiplies by the total days in the month. When your spend crosses your alert threshold (default 80%) or exceeds 100%, a live notification appears in the top bar Bell menu.',
  },
  {
    q: 'Why should I use Transfers instead of Expense when moving money to Investments or paying a Credit Card?',
    a: 'Moving ₹10,000 from Bank Account to Investments or paying off a Credit Card does not reduce your net worth — it shifts value between balance-sheet accounts. Using Wealth → Transfer Funds records a balanced double-entry transfer without inflating your monthly Expense analytics.',
  },
  {
    q: 'Can I inspect the actual debit and credit lines behind a transaction?',
    a: 'Yes! Click the scale icon on any row in Payments to open the Double-Entry Ledger Proof modal, showing every account line, type, amount, and the verified SUM = ₹0.00 invariant.',
  },
];

export default function HelpPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState(0);

  const filtered = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicNavbar />

      <main className="flex-1 px-6 py-16">
        <div className="max-w-[64rem] mx-auto space-y-12">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5E52B2]">
              Help Center
            </p>
            <h1
              className="text-4xl md:text-5xl font-medium text-black leading-tight"
              style={{ letterSpacing: '-0.04em' }}
            >
              Answers to common questions.
            </h1>
            <div className="relative max-w-md pt-2">
              <Search className="absolute left-3.5 top-5 h-4 w-4 text-black/50" />
              <Input
                placeholder="Search guides, budgets, transfers..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 h-11 rounded-full bg-white border-[#E5E5E5] text-black focus-visible:ring-[#5E52B2]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="halo-card p-8 text-center text-sm text-black/60">
                No matching help articles found.
              </div>
            ) : (
              filtered.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={item.q} className="halo-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer"
                    >
                      <span className="text-base font-semibold text-black">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#5E52B2] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-1 text-sm text-black/70 leading-relaxed border-t border-[#E5E5E5]/70">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="rounded-2xl bg-[#EFEBF9] border border-[#DFD7F7] p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#2B2644]">Ready to explore your dashboard?</h2>
              <p className="text-sm text-[#2B2644]/75">
                Jump straight into Payments, Smart Budgets, or Wealth & Accounts.
              </p>
            </div>
            <Link
              to="/login"
              className="bg-black text-white text-sm font-medium px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shrink-0"
            >
              Open Wallet
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
