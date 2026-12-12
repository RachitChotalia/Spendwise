import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicNavbar from '@/components/layout/PublicNavbar';

export default function LandingPage() {
  return (
    <div className="flex flex-col bg-[#F5F5F5] min-h-screen">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes backers-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track {
          display: flex;
          width: max-content;
          animation: marquee 22s linear infinite;
        }
        .backers-track {
          display: flex;
          width: max-content;
          animation: backers-marquee 30s linear infinite;
        }
      `}</style>
      
      {/* 1. Navbar (absolute, transparent over hero) */}
      <PublicNavbar overlay />

      {/* Hero Section Container (h-screen, overflow-hidden) */}
      <div className="h-screen flex flex-col overflow-hidden">
        <div className="flex-1 px-6 pt-20 pb-6 flex items-end">
          {/* Inner Card */}
          <div className="relative w-full rounded-2xl overflow-hidden" style={{ height: 'calc(100vh - 96px)' }}>
            
            <video 
              autoPlay 
              muted 
              loop 
              playsInline 
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
              src="/media/hero-bg.mp4"
            />

            <div className="relative z-10 flex flex-col items-start justify-start h-full p-12 pt-36">
              <h1 className="text-black text-5xl md:text-6xl font-medium leading-tight max-w-xl mb-4" style={{ letterSpacing: '-0.04em' }}>
                Master Your<br/>Wealth
              </h1>
              
              <p className="text-black/70 text-base md:text-lg max-w-md mb-8 leading-relaxed" style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}>
                An intelligent, double-entry personal finance manager built to track expenses, manage budgets, and grow your net worth effortlessly.
              </p>
              
              <Link to="/register" className="inline-flex items-center gap-3 bg-black text-white text-base md:text-lg font-medium pl-8 pr-2 py-2 rounded-full hover:bg-gray-800 transition-colors duration-200 group">
                Join us
                <div className="bg-white rounded-full p-2 group-hover:bg-white transition-colors duration-200">
                  <ArrowRight className="w-5 h-5 text-black" />
                </div>
              </Link>

              {/* Brand Marquee (inside hero, below button) */}
              <div className="mt-24 w-full max-w-md overflow-hidden relative">
                <div className="marquee-track">
                  {[...Array(2)].map((_, i) => (
                    <React.Fragment key={i}>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap" style={{ fontFamily: "Georgia, serif", fontWeight: 700, letterSpacing: '-0.02em', fontSize: '15px' }}>Stripe</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap uppercase" style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, letterSpacing: '0.08em', fontSize: '13px' }}>Visa</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap italic" style={{ fontFamily: "'Trebuchet MS', sans-serif", fontWeight: 600, letterSpacing: '0.01em', fontSize: '15px' }}>Razorpay</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap uppercase" style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, letterSpacing: '0.12em', fontSize: '13px' }}>UPI</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap" style={{ fontFamily: "Palatino, 'Book Antiqua', serif", fontWeight: 400, letterSpacing: '-0.01em', fontSize: '16px' }}>Zerodha</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap" style={{ fontFamily: "Impact, 'Arial Narrow', sans-serif", fontWeight: 400, letterSpacing: '0.04em', fontSize: '14px' }}>Mastercard</div>
                      <div className="mx-7 shrink-0 text-black/60 whitespace-nowrap" style={{ fontFamily: "Verdana, sans-serif", fontWeight: 700, letterSpacing: '-0.03em', fontSize: '13px' }}>Plaid</div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Info Section */}
      <section className="bg-[#F5F5F5] px-6 py-24">
        <div className="max-w-[88rem] mx-auto">
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 items-start">
            <div>
              <h2 className="text-black text-4xl md:text-5xl font-medium leading-tight mb-8" style={{ letterSpacing: '-0.03em' }}>
                Meet SpendWise.
              </h2>
              <Link to="/register" className="inline-flex items-center gap-3 bg-black text-white text-base font-medium pl-6 pr-2 py-2 rounded-full hover:bg-gray-800 transition-colors duration-200 group">
                Discover it
                <div className="bg-white rounded-full p-1.5 group-hover:bg-white transition-colors duration-200">
                  <ArrowRight className="w-4 h-4 text-black" />
                </div>
              </Link>
            </div>
            <div>
              <p className="text-black/70 text-2xl md:text-3xl leading-relaxed">
                SpendWise is a powerful personal wealth manager that keeps your finances balanced with professional-grade double-entry accounting.
              </p>
            </div>
          </div>

          {/* Row 2 - 4-col card grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div 
              className="lg:col-span-2 rounded-2xl p-7 min-h-80 flex flex-col justify-between"
              style={{
                backgroundImage: "url('/media/insights-card.webp')",
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <h3 className="text-black text-2xl font-medium leading-snug" style={{ letterSpacing: '-0.02em' }}>
                Insights that matter
              </h3>
              <p className="text-black/70 text-base max-w-xs">
                Gain clear visibility into your spending habits and watch your savings grow with real-time analytics.
              </p>
            </div>

            <div className="bg-[#2B2644] rounded-2xl p-7 min-h-80 flex flex-col justify-between">
              <h3 className="text-white text-2xl font-medium leading-snug" style={{ letterSpacing: '-0.02em' }}>
                Always balanced,<br/>always accurate.
              </h3>
              <p className="text-white/60 text-base">
                Every transaction is perfectly balanced across your ledger, giving you a crystal-clear audit trail.
              </p>
            </div>

            <div className="bg-[#2B2644] rounded-2xl p-7 min-h-80 flex flex-col justify-between">
              <h3 className="text-white text-2xl font-medium leading-snug" style={{ letterSpacing: '-0.02em' }}>
                Intelligently<br/>categorized
              </h3>
              <p className="text-white/60 text-base">
                Skip the task of organizing expenses manually. SpendWise tracks your cash flow dynamically for you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Backed By Section */}
      <section className="bg-[#F5F5F5] px-6">
        <div className="max-w-[88rem] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 items-center overflow-hidden">
          <div className="col-span-1">
            <p className="text-black/70 text-base leading-relaxed whitespace-pre-line">
              {"Trusted by individuals\nand financial experts worldwide."}
            </p>
          </div>
          <div className="col-span-1 md:col-span-3 relative overflow-hidden">
            <div className="backers-track">
              {[...Array(2)].map((_, i) => (
                <React.Fragment key={i}>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "'Times New Roman', serif", fontWeight: 400, letterSpacing: '0.02em', fontSize: '14px' }}>Sequoia</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "'Arial Black', sans-serif", fontWeight: 900, letterSpacing: '0.08em', fontSize: '16px' }}>A16Z</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "Impact, sans-serif", fontWeight: 700, letterSpacing: '0.05em', fontSize: '18px' }}>Y Combinator</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "Georgia, serif", fontWeight: 600, letterSpacing: '-0.02em', fontSize: '17px' }}>Index Ventures</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "Helvetica, sans-serif", fontWeight: 700, letterSpacing: '-0.01em', fontSize: '15px' }}>Accel</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap uppercase" style={{ fontFamily: "Verdana, sans-serif", fontWeight: 700, letterSpacing: '0.06em', fontSize: '14px' }}>Lightspeed</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "'Courier New', monospace", fontWeight: 700, letterSpacing: '0.18em', fontSize: '14px' }}>Founders Fund</div>
                  <div className="mx-10 shrink-0 text-black/50 whitespace-nowrap" style={{ fontFamily: "Palatino, serif", fontWeight: 500, letterSpacing: '0.03em', fontSize: '15px' }}>Benchmark</div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Use Cases Section */}
      <section className="bg-[#F5F5F5] px-6 py-24">
        <div className="max-w-[88rem] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Left column */}
            <div className="md:pr-12 md:pt-2">
              <p className="text-black/60 text-sm mb-2">SpendWise in Practice</p>
              <h2 className="text-5xl md:text-6xl font-medium leading-none mb-6 text-black" style={{ letterSpacing: '-0.04em' }}>
                Built for you
              </h2>
              <p className="text-black/60 text-base leading-relaxed max-w-sm">
                SpendWise powers a wide range of insights for individuals wanting safe and rewarding financial tracking plus more
              </p>
            </div>
            
            {/* Right column */}
            <div className="relative rounded-3xl overflow-hidden min-h-[720px]">
              <video 
                autoPlay 
                muted 
                loop 
                playsInline 
                preload="auto"
                className="absolute inset-0 w-full h-full object-cover"
                src="/media/usecase-bg.mp4"
              />
              
              <div className="relative z-10 p-10 md:p-12 h-full flex flex-col justify-end">
                <h3 className="text-black text-4xl md:text-5xl font-medium leading-tight mb-5" style={{ letterSpacing: '-0.03em' }}>
                  Personal Finance
                </h3>
                <p className="text-black/70 text-base max-w-md mb-8">
                  Lift your financial health by using SpendWise, a trusted double-entry ledger with strong reporting, letting you track with zero effort on your dashboard.
                </p>
                <div>
                  <Link to="/methodology" className="inline-flex items-center gap-3 group text-black font-medium">
                    <div className="w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center group-hover:bg-white transition-colors">
                      <ArrowRight className="w-4 h-4 text-black" />
                    </div>
                    Know more
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
