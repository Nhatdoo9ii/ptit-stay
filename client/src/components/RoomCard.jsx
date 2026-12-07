import React from 'react';
import { MapPin, Star, ShieldCheck, Users, Home, Phone } from 'lucide-react';

export default function RoomCard({ room, onSelect }) {
  const avgRating =
    room.reviews && room.reviews.length > 0
      ? (room.reviews.reduce((sum, r) => sum + r.rating, 0) / room.reviews.length).toFixed(1)
      : 'Mới';

  return (
    <div
      onClick={() => onSelect(room)}
      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-red-300 dark:hover:border-red-700 hover:shadow-md flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              room.type === 'o_ghep'
                ? 'bg-indigo-50 text-indigo-700'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {room.type === 'o_ghep' ? <Users className="w-3.5 h-3.5" /> : <Home className="w-3.5 h-3.5" />}
            {room.type === 'o_ghep' ? 'Tìm bạn ở ghép' : 'Phòng trọ'}
          </span>

          {room.verifiedByPTIT && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              SV PTIT xác thực
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-red-700 dark:group-hover:text-red-400 line-clamp-2 mb-2">
          {room.title}
        </h3>

        <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 mb-1.5">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="truncate">{room.address}</span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Khu vực: <strong className="text-slate-700 dark:text-slate-200">{room.area}</strong> • Cách PTIT: {room.distanceToPTIT}
        </p>

        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-lg p-2.5 mb-4 line-clamp-2">
          {room.utilities}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-lg font-extrabold text-red-600 dark:text-red-400">
            {(room.price / 1000000).toFixed(2).replace(/\.00$/, '')} tr
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">/tháng</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400 px-2 py-1 rounded-md">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            {avgRating} ({room.reviews?.length || 0})
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Phone className="w-3.5 h-3.5" />
            Chi tiết
          </span>
        </div>
      </div>
    </div>
  );
}
