import { useState } from 'react';
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ArrowUpRight } from 'lucide-react';

const POSTS = [
  {
    tag: 'Architecture',
    date: 'Dec 2026',
    readTime: '4 min read',
    title: 'Why Your Personal Finance App Needs a Double-Entry Ledger',
    excerpt:
      'Single-column expense trackers break down as soon as you hold multiple bank accounts, credit cards, and investments. Here is how zero-sum postings keep every balance exact.',
    body: [
      'Most personal finance apps treat money as a flat list of positive and negative numbers. That works until you transfer money from Savings to a brokerage account, or pay off a credit card bill — suddenly your monthly expense chart spikes even though your net worth did not change.',
      'In SpendWise, every financial event is stored as a Journal Entry with two or more Journal Lines that always sum to ₹0.00. Paying ₹1,200 for dinner from Cash debits Expense (+₹1,200) and credits Cash (-₹1,200). Transferring ₹15,000 from Bank Account to Investments debits Investments (+₹15,000) and credits Bank (-₹15,000) — leaving Expense analytics untouched.',
      'Because PostgreSQL validates the zero-sum invariant on every commit with a deferrable constraint trigger, balances can never drift out of sync.',
    ],
  },
  {
    tag: 'Product',
    date: 'Dec 2026',
    readTime: '3 min read',
    title: 'Catching Overspending Early with Daily Burn Projections',
    excerpt:
      'Finding out you blew your dining budget on the 30th of the month is too late. Smart Budgets compute month-end projections from your live ledger pace.',
    body: [
      'Static monthly limits only tell you what happened after the fact. SpendWise Smart Budgets pair category caps with daily burn-rate forecasting.',
      'Whenever you log an expense in Payments, SpendWise recalculates your month-to-date spend against your configured threshold (such as 80%) and projects where you will land by month-end at your current pace.',
      'Early warnings surface directly in the top navigation Bell popover so you can course-correct mid-month.',
    ],
  },
  {
    tag: 'Engineering',
    date: 'Nov 2026',
    readTime: '5 min read',
    title: 'Immutable Audit Trails: Reversing Mistakes Without SQL DELETE',
    excerpt:
      'Real ledgers never erase history. Learn how SpendWise handles user-initiated transaction removal using offsetting contra-entries.',
    body: [
      'In PostgreSQL, SpendWise attaches BEFORE UPDATE and BEFORE DELETE triggers to journal_entries and journal_lines. No row can ever be silently altered or wiped.',
      'When a user clicks Remove on a transaction in Payments, the backend generates a balanced contra-entry with negated line amounts and links the pair in journal_reversals. Account balances automatically net back to zero, dashboard aggregations exclude voided pairs, and auditors can toggle "Show Reversed Entries" at any time to review the complete trail.',
    ],
  },
];

export default function BlogPage() {
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicNavbar />

      <main className="flex-1 px-6 py-16">
        <div className="max-w-[88rem] mx-auto space-y-14">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5E52B2]">
              SpendWise Journal
            </p>
            <h1
              className="text-4xl md:text-6xl font-medium text-black leading-tight"
              style={{ letterSpacing: '-0.04em' }}
            >
              Notes on wealth, ledgers, and clarity.
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {POSTS.map((post) => (
              <article
                key={post.title}
                onClick={() => setSelectedPost(post)}
                className="halo-card p-8 flex flex-col justify-between space-y-6 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#EFEBF9] text-[#5E52B2] font-semibold">
                      {post.tag}
                    </span>
                    <span className="text-black/50">
                      {post.date} • {post.readTime}
                    </span>
                  </div>
                  <h2
                    className="text-xl font-semibold text-black group-hover:text-[#2B2644] transition-colors"
                    style={{ letterSpacing: '-0.02em' }}
                  >
                    {post.title}
                  </h2>
                  <p className="text-sm text-black/70 leading-relaxed">{post.excerpt}</p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-black group-hover:text-[#5E52B2] transition-colors">
                  Read article <ArrowUpRight className="h-4 w-4" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <Dialog open={!!selectedPost} onOpenChange={(o) => !o && setSelectedPost(null)}>
        <DialogContent className="sm:max-w-[600px] bg-white border border-[#E5E5E5] rounded-2xl">
          <DialogHeader>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#5E52B2] mb-1">
              {selectedPost?.tag} • {selectedPost?.readTime}
            </div>
            <DialogTitle className="text-2xl font-semibold text-black leading-snug">
              {selectedPost?.title}
            </DialogTitle>
            <DialogDescription className="text-black/60">
              Published {selectedPost?.date}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2 text-sm md:text-base text-black/80 leading-relaxed">
            {selectedPost?.body.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
