import React, { useState } from 'react';
import { Calendar as CalendarIcon, Check, Plus, X } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';
import { ViewingAppointment } from '../../types';
import { formatDateShortUK } from '../../utils/format';

export const ViewingsCalendarView: React.FC = () => {
  const {
    activeAgentId,
    agents,
    properties,
    viewings,
    createViewing,
    updateViewingStatus,
  } = useNetwork();

  const [statusFilter, setStatusFilter] = useState<
    'All' | ViewingAppointment['status']
  >('All');
  const [newModalOpen, setNewModalOpen] = useState(false);

  const myProperties = properties.filter((p) => p.listingAgentId === activeAgentId);
  const [selectedPropertyId, setSelectedPropertyId] = useState(
    myProperties[0]?.id ?? properties[0]?.id ?? ''
  );
  const [date, setDate] = useState('2026-12-10');
  const [timeSlot, setTimeSlot] = useState('11:30');
  const [visitorRef, setVisitorRef] = useState('TEN-DEMO-550');
  const [notes, setNotes] = useState('Accompanied viewing scheduled by agent.');

  const myViewings = viewings
    .filter(
      (v) =>
        v.listingAgentId === activeAgentId ||
        v.introducingAgentId === activeAgentId
    )
    .filter((v) => statusFilter === 'All' || v.status === statusFilter)
    .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            Viewing Calendar
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Scheduled property viewings hosted by or accompanied by{' '}
            {agents[activeAgentId].agencyName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedPropertyId(myProperties[0]?.id ?? properties[0]?.id ?? '');
            setNewModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Viewing</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit flex-wrap">
        {(['All', 'Requested', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      {myViewings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No viewings match this status filter.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {myViewings.map((v) => {
            const prop = properties.find((p) => p.id === v.propertyId);
            const hostAgent = agents[v.listingAgentId];
            const partnerAgent = v.introducingAgentId
              ? agents[v.introducingAgentId]
              : undefined;

            return (
              <div
                key={v.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-28 shrink-0 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center">
                    <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {v.timeSlot}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {formatDateShortUK(v.date)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-800">
                        {prop?.reference}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{v.visitorType}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          v.status === 'Completed'
                            ? 'text-[#15803D]'
                            : v.status === 'Confirmed'
                            ? 'text-[#1B365D]'
                            : v.status === 'Cancelled'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>

                    <h2 className="font-sans text-sm font-semibold text-slate-900">
                      {prop?.addressLine}, {prop?.city}
                    </h2>

                    <p className="text-xs text-slate-600">
                      Applicant Ref:{' '}
                      <span className="font-mono font-medium text-slate-800">
                        {v.visitorRef}
                      </span>{' '}
                      · Host: {hostAgent.agencyName}
                      {partnerAgent
                        ? ` · Accompanied by ${partnerAgent.agencyName}`
                        : ''}
                    </p>
                    <p className="text-xs text-slate-500">{v.notes}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {v.status === 'Requested' && (
                    <button
                      type="button"
                      onClick={() => updateViewingStatus(v.id, 'Confirmed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B365D] rounded-lg hover:bg-[#142947]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Confirm Slot</span>
                    </button>
                  )}
                  {(v.status === 'Confirmed' || v.status === 'Requested') && (
                    <button
                      type="button"
                      onClick={() => updateViewingStatus(v.id, 'Completed')}
                      className="px-3 py-1.5 text-xs font-semibold text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100"
                    >
                      Mark Completed
                    </button>
                  )}
                  {v.status !== 'Cancelled' && v.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => updateViewingStatus(v.id, 'Cancelled')}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {newModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#1B365D]" />
                <span>Schedule Viewing</span>
              </h2>
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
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
              <div className="grid grid-cols-2 gap-3">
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
                    Time Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="09:30">09:30</option>
                    <option value="11:30">11:30</option>
                    <option value="14:00">14:00</option>
                    <option value="16:30">16:30</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Anonymised Applicant Ref (No PII)
                </label>
                <input
                  type="text"
                  value={visitorRef}
                  onChange={(e) => setVisitorRef(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1B365D] rounded-lg"
                >
                  Save Viewing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
