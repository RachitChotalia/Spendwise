import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/features/auth/useAuth';
import { LogoIcon } from '@/components/ui/LogoIcon';

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;

  return (
    <div className="flex flex-col bg-[#F5F5F5] min-h-screen">
      
      {/* 1. Navbar (absolute, transparent over hero) */}
      <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoIcon className="w-7 h-7 text-black" />
            <span className="text-2xl font-medium tracking-tight text-black">SpendWise</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-base text-gray-700 font-medium">
            <a href="#" className="hover:text-black transition-colors duration-200">Features</a>
            <a href="#" className="hover:text-black transition-colors duration-200">Methodology</a>
            <a href="#" className="hover:text-black transition-colors duration-200">Security</a>
            <a href="#" className="hover:text-black transition-colors duration-200">Help</a>
            <a href="#" className="hover:text-black transition-colors duration-200">Blog</a>
          </div>

          <div>
            {isAuthenticated ? (
              <Link to="/dashboard" className="bg-black text-white text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 inline-block">
                Go to Dashboard
              </Link>
            ) : (
              <Link to="/login" className="bg-black text-white text-base font-medium px-7 py-2.5 rounded-full hover:bg-gray-800 transition-colors duration-200 inline-block">
                Open Wallet
              </Link>
            )}
          </div>
        </div>
      </nav>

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
              className="absolute inset-0 w-full h-full object-cover"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_161253_c72b1869-400f-45ed-ac0c-52f68c2ed5bd.mp4"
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
                <style>{`
                  @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                  }
                  .marquee-track {
                    display: flex;
                    width: max-content;
                    animation: marquee 22s linear infinite;
                  }
                `}</style>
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
                backgroundImage: "url('https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260423_164207_f243351d-ed59-48ec-83a0-a5e996bdbe3c.png&w=1280&q=85')",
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
            <style>{`
              @keyframes backers-marquee {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .backers-track {
                display: flex;
                width: max-content;
                animation: backers-marquee 30s linear infinite;
              }
            `}</style>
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
                className="absolute inset-0 w-full h-full object-cover"
                src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_183428_ab5e672a-f608-4dcb-b319-f3e040f02e2d.mp4"
              />
              
              <div className="relative z-10 p-10 md:p-12 h-full flex flex-col justify-end">
                <h3 className="text-black text-4xl md:text-5xl font-medium leading-tight mb-5" style={{ letterSpacing: '-0.03em' }}>
                  Personal Finance
                </h3>
                <p className="text-black/70 text-base max-w-md mb-8">
                  Lift your financial health by using SpendWise, a trusted double-entry ledger with strong reporting, letting you track with zero effort on your dashboard.
                </p>
                <div>
                  <a href="#" className="inline-flex items-center gap-3 group text-black font-medium">
                    <div className="w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center group-hover:bg-white transition-colors">
                      <ArrowRight className="w-4 h-4 text-black" />
                    </div>
                    Know more
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
