import PublicNavbar from '@/components/layout/PublicNavbar';
import { ShieldCheck, Lock, Database, KeyRound, FileCheck2 } from 'lucide-react';

const SAFEGUARDS = [
  {
    icon: Database,
    title: 'Database-Level Immutability',
    detail:
      'PostgreSQL triggers (trg_journal_entries_no_update and trg_journal_entries_no_delete) block any UPDATE or DELETE on posted ledger rows, making silent tampering impossible.',
  },
  {
    icon: ShieldCheck,
    title: 'Deferred Balance Constraint Triggers',
    detail:
      'Every transaction commit is verified by fn_check_journal_balance(). Unbalanced entries are rejected before hitting disk, guaranteeing zero-sum consistency.',
  },
  {
    icon: KeyRound,
    title: 'Atomic Redis Idempotency',
    detail:
      'Mutations carry a unique Idempotency-Key validated atomically via a Redis Lua script. Double-taps or network retries never duplicate ledger postings.',
  },
  {
    icon: Lock,
    title: 'HttpOnly JWT & BCrypt Hashing',
    detail:
      'Sessions use signed HMAC-SHA256 JWTs delivered in HttpOnly cookies (unreachable from client-side JavaScript) alongside BCrypt-hashed credentials.',
  },
  {
    icon: FileCheck2,
    title: 'Automated Audit Logging',
    detail:
      'Every new journal entry automatically writes a JSONB snapshot to audit_log via database trigger, preserving full traceability of all additions and contra-reversals.',
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <PublicNavbar />

      <main className="flex-1 px-6 py-16">
        <div className="max-w-[88rem] mx-auto space-y-14">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#5E52B2]">
              Security & Integrity
            </p>
            <h1
              className="text-4xl md:text-6xl font-medium text-black leading-tight"
              style={{ letterSpacing: '-0.04em' }}
            >
              Financial data protected from the browser down to PostgreSQL.
            </h1>
            <p className="text-black/70 text-lg leading-relaxed">
              SpendWise enforces strict access isolation, cryptographic session cookies, and
              database-level ledger invariants on every single request.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SAFEGUARDS.map((item, idx) => (
              <div
                key={item.title}
                className={`rounded-2xl p-8 space-y-4 ${
                  idx === 0
                    ? 'bg-[#2B2644] text-white md:col-span-2'
                    : 'halo-card'
                }`}
              >
                <div
                  className={`h-11 w-11 rounded-2xl flex items-center justify-center ${
                    idx === 0 ? 'bg-white/10' : 'bg-[#EFEBF9]'
                  }`}
                >
                  <item.icon className={`h-5 w-5 ${idx === 0 ? 'text-[#97FBD1]' : 'text-[#5E52B2]'}`} />
                </div>
                <h2
                  className={`text-2xl font-medium ${idx === 0 ? 'text-white' : 'text-black'}`}
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {item.title}
                </h2>
                <p className={`text-sm md:text-base leading-relaxed max-w-3xl ${idx === 0 ? 'text-white/70' : 'text-black/70'}`}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
