import { Link, useLocation } from 'react-router-dom';
import { Users, Lightbulb, Briefcase } from 'lucide-react';

export default function AuthLayout({ children }) {
  const location = useLocation();
  const isLogin = location.pathname === '/login';

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.06)] flex flex-col lg:flex-row overflow-hidden border border-slate-200">
        
        {/* Left Form Section */}
        <div className="w-full lg:w-[55%] p-8 sm:p-12 lg:p-16 xl:p-20 flex flex-col justify-center relative bg-white">
          <div className="max-w-md w-full mx-auto">
            {/* Logo */}
            <Link to="/" className="inline-flex items-center gap-3 mb-12 transition hover:opacity-80">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1736] text-lg font-bold text-white shadow-md">
                I
              </div>
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">IdeactraConnect</span>
            </Link>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </h2>
            <p className="text-base font-medium text-slate-600 mb-10">
              {isLogin ? 'Enter your details to access your professional network.' : 'Join the community of professionals and innovators.'}
            </p>

            {children}
          </div>
        </div>

        {/* Right Feature Highlights Section */}
        <div className="hidden lg:flex w-full lg:w-[45%] bg-[#0B1736] p-12 xl:p-16 flex-col justify-between relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -top-32 -right-32 w-[30rem] h-[30rem] bg-white/10 rounded-full blur-3xl mix-blend-overlay"></div>
            <div className="absolute bottom-0 -left-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 mt-8">
            <h3 className="text-3xl xl:text-4xl font-extrabold text-white mb-16 leading-[1.2] max-w-md drop-shadow-md">
              Connect, collaborate, and grow your professional network.
            </h3>

            <div className="space-y-10">
              <div className="flex items-start gap-5">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1.5 tracking-tight drop-shadow-sm">Build Professional Network</h4>
                  <p className="text-slate-200 text-sm font-medium leading-relaxed drop-shadow-sm">Connect with industry leaders and like-minded professionals globally.</p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1.5 tracking-tight drop-shadow-sm">Discover Opportunities</h4>
                  <p className="text-slate-200 text-sm font-medium leading-relaxed drop-shadow-sm">Find roles, projects, and collaborations that match your unique skills.</p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20 shadow-lg">
                  <Briefcase className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-1.5 tracking-tight drop-shadow-sm">Showcase Projects</h4>
                  <p className="text-slate-200 text-sm font-medium leading-relaxed drop-shadow-sm">Share your portfolio, gather feedback, and iterate with the community.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mb-8 flex items-center gap-4 bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/20 shadow-lg inline-flex w-max">
            <div className="flex -space-x-3">
              <div className="w-11 h-11 rounded-full border-2 border-[#0B1736] bg-slate-300 overflow-hidden shadow-sm"><img src="https://i.pravatar.cc/100?img=68" alt="User" className="w-full h-full object-cover" /></div>
              <div className="w-11 h-11 rounded-full border-2 border-[#0B1736] bg-slate-400 overflow-hidden shadow-sm"><img src="https://i.pravatar.cc/100?img=47" alt="User" className="w-full h-full object-cover" /></div>
              <div className="w-11 h-11 rounded-full border-2 border-[#0B1736] bg-slate-500 overflow-hidden shadow-sm"><img src="https://i.pravatar.cc/100?img=33" alt="User" className="w-full h-full object-cover" /></div>
            </div>
            <div className="text-[15px] font-medium text-slate-100 pr-2 drop-shadow-sm">
              Join <span className="font-bold text-white">10,000+</span> professionals
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
