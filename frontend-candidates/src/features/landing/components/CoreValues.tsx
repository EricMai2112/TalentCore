import { Compass, Zap, ShieldCheck, GraduationCap, Users } from 'lucide-react';

export default function CoreValues() {
  const values = [
    {
      title: 'Khách hàng là trung tâm',
      desc: 'Mọi quyết định đều xuất phát từ việc mang lại giá trị thực tiễn cho khách hàng.',
      icon: Compass,
    },
    {
      title: 'Dám nghĩ lớn & hành động nhanh',
      desc: 'Chúng tôi tiên phong, dám khác biệt để tạo ra những đột phá công nghệ.',
      icon: Zap,
    },
    {
      title: 'Chính trực & minh bạch',
      desc: 'Xây dựng niềm tin bằng sự trung thực và tinh thần trách nhiệm cao nhất.',
      icon: ShieldCheck,
    },
    {
      title: 'Học hỏi & phát triển',
      desc: 'Không ngừng học hỏi để hoàn thiện bản thân và nâng tầm đội ngũ.',
      icon: GraduationCap,
    },
    {
      title: 'Gắn kết & tôn trọng',
      desc: 'Sức mạnh của chúng tôi đến từ sự đa dạng và tinh thần đồng đội.',
      icon: Users,
    },
  ];

  return (
    <section id="values" className="py-20 lg:py-24 bg-[#040816] text-white border-b border-slate-800/80 relative overflow-hidden">
      {/* Decorative Grid & Ambient Glow */}
      <div className="absolute inset-0 tc-hero-grid opacity-50 pointer-events-none select-none" />
      <div className="absolute -top-24 right-0 w-96 h-96 rounded-full bg-violet-600/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Title */}
        <div className="text-left max-w-3xl flex flex-col gap-3.5 mb-14">
          <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-white/[0.07] border border-white/15 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
            GIÁ TRỊ CỐT LÕI
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Những giá trị định hình chúng tôi
          </h2>
        </div>

        {/* 5-Column Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-start text-left p-6 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-cyan-400/30 transition-all duration-300 group"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-cyan-400/25 flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105">
                  <Icon className="w-5 h-5 text-cyan-300" />
                </div>

                <h3 className="text-base font-bold text-white leading-snug">
                  {val.title}
                </h3>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {val.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
