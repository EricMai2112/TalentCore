export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tc-glass-canvas tc-pat-dots min-h-screen w-full flex items-center justify-center p-6 relative overflow-hidden">
      {/* Ambient Glow Light Spot 1: Cobalt-Ocean Glow */}
      <div className="tc-auth-glow-tl absolute top-[12%] right-[18%] w-[460px] h-[460px] rounded-full pointer-events-none select-none opacity-65" />

      {/* Ambient Glow Light Spot 2: Cyan-Cobalt Glow */}
      <div className="tc-auth-glow-br absolute bottom-[8%] left-[12%] w-[520px] h-[520px] rounded-full pointer-events-none select-none opacity-60" />

      {/* Decorative Frosted Blobs */}
      <div className="tc-auth-blob-a absolute -top-40 -right-44 w-[560px] h-[520px] rounded-full pointer-events-none select-none opacity-45" />
      <div className="tc-auth-blob-c absolute -top-24 -right-14 w-[340px] h-[320px] rounded-full pointer-events-none select-none opacity-40" />
      <div className="tc-auth-blob-b absolute -bottom-56 -left-36 w-[620px] h-[600px] rounded-full pointer-events-none select-none opacity-35" />
      <div className="tc-auth-blob-d absolute -bottom-24 left-10 w-[300px] h-[280px] rounded-full pointer-events-none select-none opacity-50" />

      {/* Content */}
      <div className="relative z-10 w-full flex items-center justify-center">{children}</div>
    </div>
  )
}
