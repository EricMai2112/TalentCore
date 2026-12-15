import type { Metadata } from 'next'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/src/providers/AuthProvider'
import { QueryProvider } from '@/src/providers/QueryProvider'
import { ToastProvider } from '@/src/providers/ToastProvider'

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-be-vietnam',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'TalentCore Admin',
    template: '%s | TalentCore Admin',
  },
  description: 'Hệ thống Quản trị Tuyển dụng thông minh TalentCore',
  icons: {
    icon: '/favicon-talentcore.png',
    apple: '/favicon-talentcore.png',
  },
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className={`${beVietnam.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans text-[#0b1f3a] selection:bg-cyan-500/20 selection:text-[#0052cc]">
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
