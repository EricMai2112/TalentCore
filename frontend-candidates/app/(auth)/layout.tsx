export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-73px)] w-full flex items-center justify-center py-8 sm:py-12 px-4 tc-hero-mesh tc-pat-dots text-[#0b1f3a] relative overflow-hidden">
      <div className="relative z-10 w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
