import React, { useState } from 'react';
import { X, Star, MapPin, Phone, ShieldCheck, Send } from 'lucide-react';

export default function RoomModal({ room, currentUser, onRequireAuth, onClose, onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!room) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rooms/${room._id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: currentUser.name,
          studentId: currentUser.studentId,
          rating,
          comment,
        }),
      });
      if (res.ok) {
        const updated = await res.json();
        onReviewAdded(updated);
        setComment('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
            <ShieldCheck className="w-3.5 h-3.5" />
            Review bởi sinh viên PTIT
          </span>
          <span className="text-xs text-slate-500">Khu vực {room.area}</span>
        </div>

        <h2 className="text-xl font-bold text-slate-900 mb-2 pr-8">{room.title}</h2>
        <p className="flex items-center gap-1.5 text-sm text-slate-600 mb-4">
          <MapPin className="w-4 h-4 text-red-500 shrink-0" />
          {room.address} • <span className="font-medium">Cách PTIT {room.distanceToPTIT}</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 rounded-xl bg-slate-50 p-4 border border-slate-100">
          <div>
            <p className="text-xs text-slate-500">Giá phòng / tháng</p>
            <p className="text-lg font-extrabold text-red-600">
              {room.price.toLocaleString('vi-VN')} đ
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Liên hệ (Zalo / SĐT)</p>
            <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <Phone className="w-4 h-4 text-emerald-600" />
              {room.contactName} - {room.contactZalo}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-500">Chi phí điện nước & tiện ích</p>
            <p className="text-sm text-slate-800">{room.utilities}</p>
          </div>
          {room.description && (
            <div className="sm:col-span-2">
              <p className="text-xs text-slate-500">Mô tả chi tiết</p>
              <p className="text-sm text-slate-700">{room.description}</p>
            </div>
          )}
        </div>

        {/* Reviews section */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Đánh giá từ sinh viên PTIT ({room.reviews?.length || 0})
          </h3>

          {currentUser ? (
            <form onSubmit={handleSubmit} className="mb-5 rounded-xl border border-slate-200 p-3.5 bg-slate-50/50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-600">
                  Đánh giá với tư cách: <strong className="text-slate-900">{currentUser.name}</strong> ({currentUser.studentId})
                </span>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium focus:border-red-500 focus:outline-none"
                >
                  <option value={5}>5 sao - Rất uy tín</option>
                  <option value={4}>4 sao - Tốt</option>
                  <option value={3}>3 sao - Bình thường</option>
                  <option value={2}>2 sao - Kém</option>
                  <option value={1}>1 sao - Cần tránh</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Chia sẻ trải nghiệm thực tế về chủ trọ, điện nước, an ninh..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-red-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  Gửi
                </button>
              </div>
            </form>
          ) : (
            <div className="mb-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
              <p className="text-xs text-slate-600 mb-2">
                Bạn cần đăng nhập bằng Mã sinh viên PTIT để gửi đánh giá xác thực.
              </p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Đăng nhập để đánh giá
              </button>
            </div>
          )}

          <div className="space-y-3">
            {(!room.reviews || room.reviews.length === 0) && (
              <p className="text-sm text-slate-500 text-center py-4">
                Chưa có đánh giá nào. Hãy là sinh viên PTIT đầu tiên review phòng này!
              </p>
            )}
            {room.reviews?.map((rev, idx) => (
              <div key={rev._id || idx} className="rounded-xl border border-slate-100 bg-white p-3 shadow-2xs">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{rev.author}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {rev.studentId}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
