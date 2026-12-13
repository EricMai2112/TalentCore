'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  DollarSign,
  Building2,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { CandidateOfferItem, CandidateOfferStatus } from '../../types/application.types';
import { candidateOffersApi } from '../../services/candidate-offers.api';
import { OfferLetterModal } from './OfferLetterModal';

export function CandidateOffersView() {
  const [offers, setOffers] = useState<CandidateOfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState<CandidateOfferItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOffers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await candidateOffersApi.getMyOffers();
      setOffers(data);
    } catch (err) {
      console.error('Lỗi khi tải danh sách offer:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleOpenOffer = (offer: CandidateOfferItem) => {
    setSelectedOffer(offer);
    setIsModalOpen(true);
  };

  const getStatusBadge = (status: CandidateOfferStatus, expirationDate: string) => {
    const isExpired = new Date() > new Date(expirationDate) && status === CandidateOfferStatus.SENT;

    if (isExpired || status === CandidateOfferStatus.EXPIRED) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200">
          <Clock className="w-3.5 h-3.5" />
          Đã quá hạn
        </span>
      );
    }

    switch (status) {
      case CandidateOfferStatus.SENT:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <Clock className="w-3.5 h-3.5" />
            Chờ bạn phản hồi
          </span>
        );
      case CandidateOfferStatus.ACCEPTED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã đồng ý nhận việc
          </span>
        );
      case CandidateOfferStatus.DECLINED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            Đã từ chối offer
          </span>
        );
      default:
        return null;
    }
  };

  const getDaysLeft = (expirationDate: string) => {
    const diff = new Date(expirationDate).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (days < 0) return 'Đã hết hạn';
    if (days === 0) return 'Hết hạn hôm nay';
    return `Còn ${days} ngày để phản hồi`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 py-24 space-y-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Đang tải danh sách lời mời nhận việc...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#c7e2fb] text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#0052cc] mb-2.5 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          THƯ MỜI NHẬN VIỆC CHÍNH THỨC
        </span>
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl text-[#0b1f3a]">
          Offer của tôi
        </h1>
        <p className="mt-1 text-xs font-medium sm:text-sm text-[#3b526b]">
          Xem chi tiết và phản hồi trực tuyến các thư mời nhận việc từ TalentCore
        </p>
      </div>

      {offers.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 py-20 space-y-3 text-center bg-white border border-[#dce8f5] shadow-2xs rounded-[26px]">
          <div className="flex items-center justify-center mb-1 w-14 h-14 rounded-3xl bg-emerald-50 text-emerald-600">
            <FileText size={28} />
          </div>
          <h3 className="text-base font-bold text-slate-800">Chưa có Thư mời nhận việc (Offer)</h3>
          <p className="max-w-sm text-xs text-slate-500">
            Các thư mời nhận việc chính thức sẽ được gửi tới bạn khi kết thúc vòng phỏng vấn thành công.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers.map((offer) => {
            const formattedSalary = Number(offer.salary || 0).toLocaleString('vi-VN');
            const job = offer.jobDescriptionId;
            const dept = offer.departmentId;

            return (
              <div
                key={offer._id}
                className="bg-white rounded-[26px] border border-[#dce8f5] p-5 sm:p-6 shadow-[0_14px_36px_rgba(11,31,58,0.06)] hover:border-[#93c5fd] hover:-translate-y-0.5 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div>
                      <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                        {dept?.name || 'TalentCore Technology'}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 group-hover:text-blue-600 transition-colors">
                        {offer.positionTitle}
                      </h3>
                    </div>
                    <div className="self-start sm:self-auto shrink-0">
                      {getStatusBadge(offer.status, offer.expirationDate)}
                    </div>
                  </div>

                  {/* Salary & Probation highlight */}
                  <div className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-50/60 to-blue-50/40 border border-emerald-100 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-slate-500 font-semibold uppercase">Mức lương đề nghị</span>
                      <p className="text-base sm:text-lg font-extrabold text-emerald-700">
                        {formattedSalary} {offer.currency}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[11px] text-slate-500 font-semibold uppercase">Thử việc</span>
                      <p className="text-xs font-bold text-slate-700">
                        {offer.probationDurationMonths} tháng ({offer.probationSalaryPercentage}%)
                      </p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="mt-4 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Ngày bắt đầu: <strong>{new Date(offer.startDate).toLocaleDateString('vi-VN')}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Hạn chót: <strong>{new Date(offer.expirationDate).toLocaleDateString('vi-VN')}</strong> (
                        <span className="text-amber-600 font-semibold">{getDaysLeft(offer.expirationDate)}</span>)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400 text-center sm:text-left">
                    Gửi ngày {offer.sentAt ? new Date(offer.sentAt).toLocaleDateString('vi-VN') : 'Hôm nay'}
                  </span>

                  {(() => {
                    const isCardExpired =
                      offer.status === CandidateOfferStatus.EXPIRED ||
                      (offer.status === CandidateOfferStatus.SENT && new Date() > new Date(offer.expirationDate));
                    const canCardRespond = offer.status === CandidateOfferStatus.SENT && !isCardExpired;

                    return (
                      <button
                        type="button"
                        onClick={() => handleOpenOffer(offer)}
                        className={`w-full sm:w-auto justify-center px-5 py-2.5 rounded-2xl font-extrabold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                          canCardRespond
                            ? 'tc-btn-primary text-white'
                            : 'bg-[#eff8ff] hover:bg-[#dff2fe] border border-[#c7e2fb] text-[#0052cc]'
                        }`}
                      >
                        <span>{canCardRespond ? 'Xem Thư mời & Phản hồi' : 'Xem Thư mời'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    );
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <OfferLetterModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedOffer(null);
        }}
        offer={selectedOffer}
        onOfferResponded={fetchOffers}
      />
    </div>
  );
}
