import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft, ChevronRight, CheckCircle2, Clock, IndianRupee,
  Building2, CalendarDays, RotateCcw, Send,
} from 'lucide-react';
import API from '../api/axios';
import { todayIST } from '../utils/bookingTime';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const shiftMonth = (monthStr, delta) => {
  const [y, m] = monthStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
};

const formatMonthLabel = (monthStr) => {
  const [y, m] = monthStr.split('-').map(Number);
  return `${MONTH_NAMES[(m || 1) - 1]} ${y}`;
};

const fmtCurrency = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

const PAYOUT_BADGE = {
  received: 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30',
  transferred: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  pending: 'bg-amber-500/15 text-amber-500 border border-amber-500/30',
};

const PAYOUT_LABEL = {
  received: 'Received',
  transferred: 'Transferred · Confirm',
  pending: 'Pending Payout',
};

export default function OwnerRevenueCalendar({ showMessage }) {
  const today = todayIST();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [groundId, setGroundId] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewScope, setViewScope] = useState('day'); // 'day' | 'month'
  const [referenceInput, setReferenceInput] = useState('');
  const [busyKey, setBusyKey] = useState('');

  const fetchRevenue = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await API.get(`/bookings/owner/revenue?month=${month}&groundId=${groundId}`);
      setData(res);
    } catch (err) {
      showMessage?.(err.response?.data?.message || 'Failed to load revenue report', 'error');
    } finally {
      setLoading(false);
    }
  }, [month, groundId, showMessage]);

  useEffect(() => {
    fetchRevenue();
  }, [fetchRevenue]);

  // Keep selectedDate inside the active month when switching months
  useEffect(() => {
    if (!selectedDate || !selectedDate.startsWith(`${month}-`)) {
      const defaultDate = month === today.slice(0, 7) ? today : `${month}-01`;
      setSelectedDate(defaultDate);
    }
  }, [month, selectedDate, today]);

  const handleMarkPayout = async (payload, label) => {
    const key = label || 'action';
    setBusyKey(key);
    try {
      const { data: res } = await API.patch('/bookings/owner/payout-received', {
        groundId,
        reference: referenceInput.trim() || undefined,
        ...payload,
      });
      showMessage?.(res.message || 'Payout status updated', 'success');
      if (res.modifiedCount > 0 && payload.action !== 'undo') {
        setReferenceInput('');
      }
      await fetchRevenue();
    } catch (err) {
      showMessage?.(err.response?.data?.message || 'Failed to update payout status', 'error');
    } finally {
      setBusyKey('');
    }
  };

  // Build 7-column calendar cells for active YYYY-MM
  const calendarCells = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const firstDow = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${month}-${String(day).padStart(2, '0')}`;
      cells.push({ day, dateStr });
    }
    return cells;
  }, [month]);

  const summary = data?.summary || {
    bookingCount: 0,
    grossRevenue: 0,
    platformCommission: 0,
    ownerPayout: 0,
    receivedAmount: 0,
    transferredAmount: 0,
    pendingAmount: 0,
  };
  const daily = data?.daily || {};
  const grounds = data?.grounds || [];
  const byGround = data?.byGround || [];
  const allBookings = data?.bookings || [];

  const visibleBookings = useMemo(() => {
    if (viewScope === 'month') return allBookings;
    return allBookings.filter((b) => b.date === selectedDate);
  }, [allBookings, viewScope, selectedDate]);

  const selectedDayInfo = daily[selectedDate] || null;
  const unreceivedMonthAmount = summary.pendingAmount + summary.transferredAmount;
  const unreceivedDayAmount = selectedDayInfo
    ? (selectedDayInfo.pendingAmount + selectedDayInfo.transferredAmount)
    : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Month Picker + Venue Grouping Selector */}
      <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-green-500">
              Revenue &amp; Payouts
            </p>
            <h3 className="font-bebas text-3xl tracking-wide text-gray-900 dark:text-white mt-0.5">
              {formatMonthLabel(month)}
            </h3>
            <p className="text-xs text-gray-500">
              Grouped revenue across your venues with daily calendar breakdown and transfer confirmation.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setMonth((m) => shiftMonth(m, -1))}
              aria-label="Previous month"
              className="p-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-green-400/40 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <input
              type="month"
              value={month}
              onChange={(e) => e.target.value && setMonth(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs font-semibold outline-none focus:border-green-400"
            />
            <button
              type="button"
              onClick={() => setMonth((m) => shiftMonth(m, 1))}
              aria-label="Next month"
              className="p-2 rounded-xl border border-black/10 dark:border-white/10 hover:border-green-400/40 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Venue group pills */}
        {grounds.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mt-4 pt-4 border-t border-black/5 dark:border-white/5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1 mr-1">
              <Building2 size={12} /> Venues:
            </span>
            <button
              type="button"
              onClick={() => setGroundId('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                groundId === 'all'
                  ? 'bg-green-400/15 border-green-400/40 text-green-500'
                  : 'border-black/10 dark:border-white/10 text-gray-500 hover:border-black/20 dark:hover:border-white/20'
              }`}
            >
              All Venues ({grounds.length})
            </button>
            {grounds.map((g) => (
              <button
                key={g._id}
                type="button"
                onClick={() => setGroundId(String(g._id))}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  groundId === String(g._id)
                    ? 'bg-green-400/15 border-green-400/40 text-green-500'
                    : 'border-black/10 dark:border-white/10 text-gray-500 hover:border-black/20 dark:hover:border-white/20'
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Monthly KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-4">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Gross Revenue</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{fmtCurrency(summary.grossRevenue)}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">{summary.bookingCount} paid booking{summary.bookingCount === 1 ? '' : 's'}</p>
        </div>

        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-4">
          <p className="text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Your Net Payout</p>
          <p className="text-2xl font-bold text-green-500 mt-1">{fmtCurrency(summary.ownerPayout)}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Platform fee: {fmtCurrency(summary.platformCommission)}</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4">
          <p className="text-[11px] text-emerald-500 uppercase tracking-wider font-semibold">Marked Received</p>
          <p className="text-2xl font-bold text-emerald-500 mt-1">{fmtCurrency(summary.receivedAmount)}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Confirmed settled</p>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4 flex flex-col justify-between">
          <div>
            <p className="text-[11px] text-amber-500 uppercase tracking-wider font-semibold">Awaiting Receipt</p>
            <p className="text-2xl font-bold text-amber-500 mt-1">{fmtCurrency(unreceivedMonthAmount)}</p>
            {summary.transferredAmount > 0 && (
              <p className="text-[11px] text-blue-400 mt-0.5">{fmtCurrency(summary.transferredAmount)} marked sent by team</p>
            )}
          </div>
          {unreceivedMonthAmount > 0 && (
            <button
              type="button"
              disabled={busyKey === 'month'}
              onClick={() => {
                if (window.confirm(`Mark all unpaid/transferred bookings in ${formatMonthLabel(month)} (${fmtCurrency(unreceivedMonthAmount)}) as received?`)) {
                  handleMarkPayout({ month }, 'month');
                }
              }}
              className="mt-2 text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black transition-colors disabled:opacity-50"
            >
              {busyKey === 'month' ? 'Updating…' : 'Mark Month Received'}
            </button>
          )}
        </div>
      </div>

      {/* Grouped Venue Breakdown (when viewing All Venues and owner has multiple venues) */}
      {groundId === 'all' && byGround.length > 1 && (
        <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Grouped Breakdown by Venue ({formatMonthLabel(month)})
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {byGround.map((vg) => {
              const due = vg.pendingAmount + vg.transferredAmount;
              return (
                <button
                  key={vg.groundId}
                  type="button"
                  onClick={() => setGroundId(String(vg.groundId))}
                  className="text-left rounded-2xl border border-black/10 dark:border-white/10 hover:border-green-400/40 p-3.5 transition-all bg-black/[0.02] dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{vg.name}</p>
                    <span className="text-[11px] text-gray-500 capitalize">{vg.venueType}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs mt-2">
                    <span className="text-gray-500">{vg.bookingCount} bookings · Net {fmtCurrency(vg.ownerPayout)}</span>
                    <span className={due > 0 ? 'text-amber-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                      {due > 0 ? `${fmtCurrency(due)} pending` : vg.receivedAmount > 0 ? 'All received' : '—'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Calendar-wise Revenue View */}
      <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-5">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-green-500" />
            <p className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
              Calendar-Wise Revenue
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Received</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-400" /> Transferred</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Pending</span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 mb-1.5">
          {WEEKDAYS.map((w) => (
            <div key={w} className="text-center text-[10px] font-bold uppercase tracking-wider text-gray-500 py-1">
              {w}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-500">Loading monthly revenue calendar…</div>
        ) : (
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="min-h-[68px] sm:min-h-[78px]" />;
              const info = daily[cell.dateStr];
              const isSelected = viewScope === 'day' && selectedDate === cell.dateStr;
              const isToday = cell.dateStr === today;
              const hasRev = info && info.count > 0;

              let statusDot = 'bg-emerald-500';
              if (hasRev) {
                if (info.pendingAmount > 0) statusDot = 'bg-amber-500';
                else if (info.transferredAmount > 0) statusDot = 'bg-blue-400';
              }

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.dateStr);
                    setViewScope('day');
                  }}
                  className={`min-h-[68px] sm:min-h-[78px] rounded-xl p-1.5 sm:p-2 border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-green-500 bg-green-500/10 ring-2 ring-green-500/20'
                      : hasRev
                        ? 'border-black/10 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.03] hover:border-green-400/40'
                        : 'border-black/5 dark:border-white/5 opacity-60 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-bold ${isToday ? 'text-green-500 underline' : 'text-gray-700 dark:text-gray-300'}`}>
                      {cell.day}
                    </span>
                    {hasRev && <span className={`w-2 h-2 rounded-full ${statusDot}`} />}
                  </div>

                  {hasRev ? (
                    <div className="mt-1">
                      <p className="text-[11px] sm:text-xs font-bold text-gray-900 dark:text-white leading-tight truncate">
                        {fmtCurrency(info.payout || info.gross)}
                      </p>
                      <p className="text-[9px] text-gray-500 truncate">
                        {info.count} {info.count === 1 ? 'slot' : 'slots'}
                      </p>
                    </div>
                  ) : (
                    <span className="text-[10px] text-gray-400">—</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Day / Full Month Payout Ledger */}
      <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0d0d0d] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="font-bebas text-2xl tracking-wide text-gray-900 dark:text-white">
              {viewScope === 'month' ? `${formatMonthLabel(month)} Bookings` : `Day Ledger · ${selectedDate}`}
            </h4>
            <p className="text-xs text-gray-500">
              {viewScope === 'day' && selectedDayInfo
                ? `Gross ${fmtCurrency(selectedDayInfo.gross)} · Fee ${fmtCurrency(selectedDayInfo.commission)} · Net ${fmtCurrency(selectedDayInfo.payout)}`
                : `${visibleBookings.length} booking${visibleBookings.length === 1 ? '' : 's'} shown`}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex rounded-xl border border-black/10 dark:border-white/10 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewScope('day')}
                className={`px-3 py-1 rounded-lg font-semibold ${viewScope === 'day' ? 'bg-green-400 text-black' : 'text-gray-500'}`}
              >
                Selected Day
              </button>
              <button
                type="button"
                onClick={() => setViewScope('month')}
                className={`px-3 py-1 rounded-lg font-semibold ${viewScope === 'month' ? 'bg-green-400 text-black' : 'text-gray-500'}`}
              >
                All Month ({allBookings.length})
              </button>
            </div>

            {viewScope === 'day' && unreceivedDayAmount > 0 && (
              <button
                type="button"
                disabled={busyKey === `day-${selectedDate}`}
                onClick={() => handleMarkPayout({ date: selectedDate }, `day-${selectedDate}`)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} />
                {busyKey === `day-${selectedDate}` ? 'Saving…' : `Mark Day Received (${fmtCurrency(unreceivedDayAmount)})`}
              </button>
            )}
          </div>
        </div>

        {/* Optional UTR / settlement reference note */}
        {visibleBookings.some((b) => b.ownerPayout > 0 && b.payoutStatus !== 'received') && (
          <div className="mb-4 flex items-center gap-2">
            <IndianRupee size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={referenceInput}
              onChange={(e) => setReferenceInput(e.target.value)}
              placeholder="Optional UTR / transfer note when marking received..."
              className="flex-1 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-green-400"
            />
          </div>
        )}

        {visibleBookings.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            No paid bookings recorded for {viewScope === 'month' ? formatMonthLabel(month) : selectedDate}.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleBookings.map((b) => {
              const pStatus = b.payoutStatus || 'pending';
              const isPaidAmount = b.ownerPayout > 0 || b.totalPrice > 0;
              return (
                <div
                  key={b._id}
                  className="rounded-2xl border border-black/10 dark:border-white/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/[0.015] dark:bg-white/[0.02]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        {b.ground?.name || 'Venue'}
                      </p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PAYOUT_BADGE[pStatus] || PAYOUT_BADGE.pending}`}>
                        {PAYOUT_LABEL[pStatus] || 'Pending Payout'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      📅 {b.date} · 🕐 {b.startTime}–{b.endTime}
                      {b.sportName ? ` · ${b.sportName}` : ''}
                      {b.courtName ? ` (${b.courtName})` : b.poolName ? ` (${b.poolName})` : ''}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      👤 {b.player?.name || 'Player'}{b.player?.phone ? ` · ${b.player.phone}` : ''}
                      {b.payoutReference ? ` · Ref: ${b.payoutReference}` : ''}
                    </p>
                    {b.payoutTransferredAt && pStatus === 'transferred' && (
                      <p className="text-[11px] text-blue-400 mt-0.5 flex items-center gap-1">
                        <Send size={11} /> Marked transferred on {new Date(b.payoutTransferredAt).toLocaleDateString()}
                      </p>
                    )}
                    {b.payoutReceivedAt && pStatus === 'received' && (
                      <p className="text-[11px] text-emerald-500 mt-0.5 flex items-center gap-1">
                        <Clock size={11} /> Confirmed received on {new Date(b.payoutReceivedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-center shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-bold text-green-500">{fmtCurrency(b.ownerPayout)}</p>
                      <p className="text-[10px] text-gray-500">
                        Gross {fmtCurrency(b.totalPrice)} · Fee {fmtCurrency(b.platformCommission)}
                      </p>
                    </div>

                    {isPaidAmount && pStatus !== 'received' && (
                      <button
                        type="button"
                        disabled={busyKey === b._id}
                        onClick={() => handleMarkPayout({ bookingIds: [b._id] }, b._id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        {busyKey === b._id ? 'Saving…' : 'Mark as Received'}
                      </button>
                    )}

                    {isPaidAmount && pStatus === 'received' && (
                      <button
                        type="button"
                        title="Undo received status"
                        disabled={busyKey === `undo-${b._id}`}
                        onClick={() => handleMarkPayout({ bookingIds: [b._id], action: 'undo' }, `undo-${b._id}`)}
                        className="p-2 rounded-xl border border-black/10 dark:border-white/10 text-gray-400 hover:text-amber-500 hover:border-amber-500/30 transition-colors disabled:opacity-50"
                      >
                        <RotateCcw size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
