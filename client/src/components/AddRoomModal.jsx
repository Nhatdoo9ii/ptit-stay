import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function AddRoomModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    type: 'phong_tro',
    area: 'Ao Sen',
    address: '',
    price: 2500000,
    distanceToPTIT: '500m',
    utilities: 'Điện 3.5k/số, Nước 25k/khối, Wifi 100k',
    description: '',
    contactName: '',
    contactZalo: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      if (res.ok) {
        const created = await res.json();
        onCreated(created);
        setForm({
          title: '',
          type: 'phong_tro',
          area: 'Ao Sen',
          address: '',
          price: 2500000,
          distanceToPTIT: '500m',
          utilities: 'Điện 3.5k/số, Nước 25k/khối, Wifi 100k',
          description: '',
          contactName: '',
          contactZalo: '',
        });
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-slate-900 mb-4">Đăng tin trọ / Tìm bạn ở ghép</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Loại tin</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="phong_tro">Cho thuê phòng trọ</option>
                <option value="o_ghep">Tìm bạn ở ghép</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Khu vực Hà Đông</label>
              <select
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Ao Sen">Ao Sen</option>
                <option value="Mộ Lao">Mộ Lao</option>
                <option value="Văn Quán">Văn Quán</option>
                <option value="Chiến Thắng">Chiến Thắng</option>
                <option value="Nguyễn Trãi">Nguyễn Trãi</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tiêu đề *</label>
            <input
              type="text"
              required
              placeholder="VD: Phòng khép kín ngõ 36 Ao Sen hoặc Tìm 1 bạn nam ở ghép..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Địa chỉ cụ thể *</label>
            <input
              type="text"
              required
              placeholder="Số nhà, ngõ, đường..."
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Giá (VNĐ/tháng) *</label>
              <input
                type="number"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Cách PTIT</label>
              <input
                type="text"
                value={form.distanceToPTIT}
                onChange={(e) => setForm({ ...form, distanceToPTIT: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Giá điện nước & tiện ích</label>
            <input
              type="text"
              value={form.utilities}
              onChange={(e) => setForm({ ...form, utilities: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tên liên hệ *</label>
              <input
                type="text"
                required
                placeholder="VD: Minh (B23DCCN)"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">SĐT / Zalo *</label>
              <input
                type="text"
                required
                placeholder="09xxxxxxxx"
                value={form.contactZalo}
                onChange={(e) => setForm({ ...form, contactZalo: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mô tả thêm</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Giờ giấc, nội thất, yêu cầu bạn ở ghép..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {submitting ? 'Đang đăng...' : 'Đăng tin ngay'}
          </button>
        </form>
      </div>
    </div>
  );
}
