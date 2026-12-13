'use client'

interface ApplicationTabsNavProps {
  activeTab: 'my_applications' | 'interviews' | 'offers'
  onChangeTab: (tab: 'my_applications' | 'interviews' | 'offers') => void
  interviewCount?: number
  offerCount?: number
}

export function ApplicationTabsNav({
  activeTab,
  onChangeTab,
  interviewCount = 0,
  offerCount = 0
}: ApplicationTabsNavProps) {
  return (
    <div className="sticky top-16 lg:top-[73px] z-30 bg-white/95 backdrop-blur-md border-b border-[#dce8f5] shadow-[0_6px_20px_-10px_rgba(11,31,58,0.06)]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:justify-center sm:gap-3 overflow-hidden">
          <button
            type="button"
            onClick={() => onChangeTab('my_applications')}
            className={`w-full sm:w-auto px-2 sm:px-5 py-2 rounded-xl text-[11.5px] sm:text-sm transition-all cursor-pointer text-center justify-center flex items-center whitespace-nowrap ${
              activeTab === 'my_applications'
                ? 'bg-[#eff8ff] text-[#0052cc] border border-[#bae6fd] font-extrabold shadow-2xs'
                : 'text-[#3b526b] hover:text-[#0b1f3a] hover:bg-[#f5f9fe] font-semibold'
            }`}
          >
            Ứng tuyển của tôi
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('interviews')}
            className={`w-full sm:w-auto px-2 sm:px-5 py-2 rounded-xl text-[11.5px] sm:text-sm transition-all cursor-pointer text-center justify-center flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
              activeTab === 'interviews'
                ? 'bg-[#eff8ff] text-[#0052cc] border border-[#bae6fd] font-extrabold shadow-2xs'
                : 'text-[#3b526b] hover:text-[#0b1f3a] hover:bg-[#f5f9fe] font-semibold'
            }`}
          >
            <span>Lịch phỏng vấn</span>
            {interviewCount > 0 && (
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] ${
                activeTab === 'interviews'
                  ? 'bg-[#0052cc] text-white font-extrabold'
                  : 'bg-[#eef4fb] text-[#1e3a5f] font-bold'
              }`}>
                {interviewCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('offers')}
            className={`w-full sm:w-auto px-2 sm:px-5 py-2 rounded-xl text-[11.5px] sm:text-sm transition-all cursor-pointer text-center justify-center flex items-center gap-1 sm:gap-1.5 whitespace-nowrap ${
              activeTab === 'offers'
                ? 'bg-[#eff8ff] text-[#0052cc] border border-[#bae6fd] font-extrabold shadow-2xs'
                : 'text-[#3b526b] hover:text-[#0b1f3a] hover:bg-[#f5f9fe] font-semibold'
            }`}
          >
            <span>Offer</span>
            {offerCount > 0 && (
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] ${
                activeTab === 'offers'
                  ? 'bg-emerald-600 text-white font-extrabold'
                  : 'bg-[#eef4fb] text-[#1e3a5f] font-bold'
              }`}>
                {offerCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
