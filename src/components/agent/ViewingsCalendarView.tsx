import React, { useState } from 'react';
import { Calendar as CalendarIcon, Check, LayoutGrid, List, Plus, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { ViewingAppointment } from '../../types';
import { AgentMonogram } from '../AgentMonogram';
import { formatDateShortUK } from '../../utils/format';

const GRID_DAYS = [
  { date: '2026-12-02', label: 'Wed 02' },
  { date: '2026-12-04', label: 'Fri 04' },
  { date: '2026-12-05', label: 'Sat 05' },
  { date: '2026-12-07', label: 'Mon 07' },
  { date: '2026-12-08', label: 'Tue 08' },
  { date: '2026-12-09', label: 'Wed 09' },
];

const TIME_SLOTS = ['09:30', '11:00', '14:30', '16:30'];

export const ViewingsCalendarView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    viewings,
    agencyReceivedViewings,
    createViewing,
    updateViewingStatus,
    updateTenantViewing,
  } = useNetwork();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState<
    'All' | ViewingAppointment['status']
  >('All');
  const [newModalOpen, setNewModalOpen] = useState(false);

  const myProperties = properties.filter(
    (p) => p.listingAgentId === activeAgentId
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState(
    myProperties[0]?.id ?? properties[0]?.id ?? ''
  );
  const [date, setDate] = useState('2026-12-08');
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [visitorRef, setVisitorRef] = useState('TEN-DEMO-550');
  const [notes, setNotes] = useState('Accompanied viewing scheduled.');

  const myViewings = viewings
    .filter(
      (v) =>
        v.listingAgentId === activeAgentId ||
        v.introducingAgentId === activeAgentId
    )
    .filter((v) => statusFilter === 'All' || v.status === statusFilter)
    .sort((a, b) =>
      `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`)
    );

  const openSlotModal = (presetDate: string, presetTime: string) => {
    setSelectedPropertyId(myProperties[0]?.id ?? properties[0]?.id ?? '');
    setDate(presetDate);
    setTimeSlot(presetTime);
    setNewModalOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId) return;
    createViewing({
      propertyId: selectedPropertyId,
      visitorType: 'Direct Tenant Enquiry (Demo)',
      visitorRef,
      date,
      timeSlot,
      notes,
    });
    setNewModalOpen(false);
  };

  const slotColor = (status: ViewingAppointment['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-50 border-emerald-300 text-emerald-950';
      case 'Confirmed':
        return 'bg-purple-50 border-purple-300 text-purple-950';
      case 'Requested':
        return 'bg-amber-50 border-amber-300 text-amber-950';
      default:
        return 'bg-slate-100 border-slate-200 text-slate-600';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Viewing Calendar
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {agents[activeAgentId].agencyName} · Click any open slot to schedule
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openSlotModal('2026-12-08', '11:00')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            <span>Book Slot</span>
          </button>
        </div>
      </div>

      {agencyReceivedViewings.length > 0 && (
        <div className="bg-white border border-purple-200 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Incoming Applicant Viewing Requests ({agencyReceivedViewings.length})
              </h2>
              <p className="text-xs text-slate-500">
                Direct viewing bookings synced from registered Tenant Applicant accounts.
              </p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {agencyReceivedViewings.map((tv) => (
              <div
                key={tv.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {tv.propertyAddress} ({tv.propertyPostcode}) ·{' '}
                    <span className="font-mono">{tv.timeSlot}</span> on{' '}
                    {formatDateShortUK(tv.preferredDate)}
                  </p>
                  <p className="text-xs text-slate-600">
                    {tv.viewingFormat} · {tv.householdSummary} ·{' '}
                    <span className="font-semibold text-purple-800">
                      {tv.status}
                    </span>
                  </p>
                </div>
                {tv.status !== 'Cancelled' && tv.status !== 'Completed' && (
                  <div className="flex items-center gap-2 shrink-0">
                    {tv.status !== 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() =>
                          void updateTenantViewing(tv.id, { status: 'Confirmed' })
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-purple-700 rounded-lg hover:bg-purple-800"
                      >
                        Confirm
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        void updateTenantViewing(tv.id, { status: 'Completed' })
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg"
                    >
                      Complete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'grid' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <div className="p-3">Time</div>
              {GRID_DAYS.map((d) => (
                <div key={d.date} className="p-3 border-l border-slate-200">
                  {d.label}
                </div>
              ))}
            </div>

            {TIME_SLOTS.map((slot) => (
              <div
                key={slot}
                className="grid grid-cols-7 border-b last:border-b-0 border-slate-100"
              >
                <div className="p-3 font-mono text-xs font-semibold text-slate-500 flex items-center">
                  {slot}
                </div>

                {GRID_DAYS.map((day) => {
                  const match = myViewings.find(
                    (v) =>
                      v.date === day.date &&
                      v.timeSlot.slice(0, 2) === slot.slice(0, 2) &&
                      v.status !== 'Cancelled'
                  );
                  const prop = match
                    ? properties.find((p) => p.id === match.propertyId)
                    : undefined;

                  return (
                    <div
                      key={`${day.date}-${slot}`}
                      className="p-2 border-l border-slate-100 min-h-[86px]"
                    >
                      {match ? (
                        <div
                          className={`h-full rounded-lg border p-2 flex flex-col justify-between text-[11px] ${slotColor(
                            match.status
                          )}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono font-semibold">
                                {match.timeSlot}
                              </span>
                              <span className="font-semibold">
                                {match.status}
                              </span>
                            </div>
                            <p className="font-semibold truncate mt-0.5">
                              {prop?.area ?? prop?.reference}
                            </p>
                            <p className="truncate opacity-80">
                              {match.visitorRef.split(' ')[0]}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-1 pt-1">
                            <AgentMonogram
                              agentId={
                                match.introducingAgentId ?? match.listingAgentId
                              }
                            />
                            {match.status === 'Requested' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateViewingStatus(match.id, 'Confirmed')
                                }
                                className="px-1.5 py-0.5 text-[10px] font-semibold bg-purple-700 text-white rounded"
                              >
                                Confirm
                              </button>
                            )}
                            {match.status === 'Confirmed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateViewingStatus(match.id, 'Completed')
                                }
                                className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-600 text-white rounded"
                              >
                                Done
                              </button>
                            )}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSlotModal(day.date, slot)}
                          className="w-full h-full rounded-lg border border-dashed border-purple-200 hover:border-pink-400 hover:bg-purple-50/40 text-[11px] text-slate-400 hover:text-purple-700 transition-colors flex items-center justify-center"
                        >
                          + Open
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit flex-wrap">
            {(
              ['All', 'Requested', 'Confirmed', 'Completed', 'Cancelled'] as const
            ).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {myViewings.map((v) => {
              const prop = properties.find((p) => p.id === v.propertyId);
              return (
                <div
                  key={v.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-24 shrink-0 bg-slate-50 border border-slate-200 rounded-lg p-2 text-center">
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {v.timeSlot}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {formatDateShortUK(v.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {prop?.addressLine}
                      </p>
                      <p className="text-xs text-slate-600">
                        {v.visitorRef} ·{' '}
                        <span className="font-semibold">{v.status}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {v.status === 'Requested' && (
                      <button
                        type="button"
                        onClick={() => updateViewingStatus(v.id, 'Confirmed')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-purple-700 rounded-lg"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm</span>
                      </button>
                    )}
                    {(v.status === 'Confirmed' || v.status === 'Requested') && (
                      <button
                        type="button"
                        onClick={() => updateViewingStatus(v.id, 'Completed')}
                        className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg"
                      >
                        Done
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden max-h-[90dvh] flex flex-col">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <h2 className="font-sans text-base font-semibold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-purple-700" />
                <span>Book Viewing Slot</span>
              </h2>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property
                </label>
                <select
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.reference} · {p.addressLine}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Applicant Ref (No PII)
                </label>
                <input
                  type="text"
                  value={visitorRef}
                  onChange={(e) => setVisitorRef(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#6B1385] to-[#BE185D] rounded-lg hover:opacity-95"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
