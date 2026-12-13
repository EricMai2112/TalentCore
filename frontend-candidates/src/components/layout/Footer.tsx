import Link from 'next/link';
import { Mail, Phone, MapPin, Building2 } from 'lucide-react';
import BrandLogo from '@/src/components/common/BrandLogo';

export default function Footer() {
  return (
    <footer
      id="footer"
      className="w-full bg-white border-t border-[#dce8f5] pt-14 pb-10 text-[#3b526b]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1-2: Brand & Corporate Entity Details (50% width on desktop like penciltest.ai) */}
          <div className="lg:col-span-2 flex flex-col gap-4 text-left pr-0 lg:pr-8">
            <div>
              <BrandLogo variant="light" size="md" href="/" />
              <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#0284c7]">
                TẬP ĐOÀN CÔNG NGHỆ &amp; HỆ SINH THÁI GIẢI PHÁP SỐ
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#3b526b] max-w-md">
              TalentCore tiên phong nghiên cứu, phát triển các nền tảng Điện toán đám mây, Trí tuệ nhân tạo, Quản trị nhân sự thông minh và An ninh mạng cho doanh nghiệp trong kỷ nguyên số.
            </p>

            <div className="mt-1 space-y-2.5 text-[13.5px] text-[#3b526b]">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-[#0284c7] shrink-0 mt-1" />
                <span>
                  <strong className="font-bold text-[#0b1f3a]">CÔNG TY CỔ PHẦN CÔNG NGHỆ TALENTCORE VIỆT NAM</strong>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0284c7] shrink-0 mt-1" />
                <span>
                  Tầng 7, Tòa nhà Innovation Hub, Khu Công nghệ cao Hòa Lạc, Thạch Thất, Hà Nội
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span className="inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#0284c7] shrink-0" />
                  <span>Hotline: <strong className="text-[#0b1f3a]">(+84) 24 1234 5678</strong></span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#0284c7] shrink-0" />
                  <span>Email: <strong className="text-[#0b1f3a]">hello@talentcore.vn</strong></span>
                </span>
              </div>
            </div>
          </div>

          {/* Column 3: Ecosystem & Careers */}
          <div>
            <h3 className="text-xs font-extrabold tracking-[0.1em] uppercase text-[#0b1f3a] mb-4 text-left">
              KHÁM PHÁ &amp; SỰ NGHIỆP
            </h3>
            <ul className="flex flex-col gap-2.5 text-[14px] text-left">
              <li>
                <Link href="/#about" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Giới thiệu về TalentCore
                </Link>
              </li>
              <li>
                <Link href="/#products" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Nền tảng TalentHRM AI
                </Link>
              </li>
              <li>
                <Link href="/#products" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Hạ tầng TC Cloud &amp; DataCore
                </Link>
              </li>
              <li>
                <Link href="/#products" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  An ninh mạng SecureCore
                </Link>
              </li>
              <li>
                <Link href="/#careers" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Văn hóa &amp; Con người
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="text-[#3b526b] hover:text-[#0052cc] font-semibold transition-colors">
                  Vị trí đang tuyển dụng
                </Link>
              </li>
              <li>
                <Link href="/#news" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Tin tức &amp; Sự kiện
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Câu hỏi thường gặp (FAQ)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Account & Legal */}
          <div>
            <h3 className="text-xs font-extrabold tracking-[0.1em] uppercase text-[#0b1f3a] mb-4 text-left">
              ỨNG VIÊN &amp; PHÁP LÝ
            </h3>
            <ul className="flex flex-col gap-2.5 text-[14px] text-left">
              <li>
                <Link href="/login" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Đăng nhập ứng viên
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Tạo tài khoản mới
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Chính sách bảo mật dữ liệu
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Quy chế phỏng vấn &amp; Offer
                </Link>
              </li>
              <li>
                <a href="mailto:support@talentcore.vn" className="text-[#3b526b] hover:text-[#0052cc] transition-colors">
                  Trung tâm hỗ trợ ứng viên
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright bar */}
        <div className="mt-12 pt-6 border-t border-[#e6eff8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5b728a]">
          <p>© {new Date().getFullYear()} TalentCore Corporation. Bảo lưu mọi quyền.</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 font-medium">
            <Link href="/terms" className="hover:text-[#0052cc] transition-colors">
              Điều khoản
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/privacy" className="hover:text-[#0052cc] transition-colors">
              Bảo mật
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/#faq" className="hover:text-[#0052cc] transition-colors">
              Hỏi đáp
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/jobs" className="hover:text-[#0052cc] transition-colors">
              Tuyển dụng
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
