import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import Header from "@/src/components/layout/Header";
import Footer from "@/src/components/layout/Footer";
import { QueryProvider } from "@/src/providers/QueryProvider";
import { AuthProvider } from "@/src/providers/AuthProvider";
import { NotificationProvider } from "@/src/providers/NotificationProvider";
import { ToastContainer } from "react-toastify";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TalentCore - Công nghệ cốt lõi, Kiến tạo tương lai",
  description: "Tập đoàn công nghệ & hệ sinh thái giải pháp số đột phá. Khám phá cơ hội nghề nghiệp tại TalentCore.",
  icons: {
    icon: [
      { url: "/favicon-talentcore.png", type: "image/png" },
    ],
    shortcut: "/favicon-talentcore.png",
    apple: "/favicon-talentcore.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} light h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0b1f3a] selection:bg-cyan-500/20 selection:text-[#0052cc]">
        <QueryProvider>
          <AuthProvider>
            <NotificationProvider>
              <Header />
              <main className="flex flex-col flex-1 w-full min-w-0">
                <ToastContainer
                  position="top-right"
                  autoClose={3500}
                  hideProgressBar={false}
                  newestOnTop
                  closeOnClick
                  pauseOnHover
                  theme="light"
                />
                {children}
              </main>
              <Footer />
            </NotificationProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
