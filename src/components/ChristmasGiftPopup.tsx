import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useNetwork } from '../context/NetworkContext';
import { submitNetworkLead } from '../services/firestoreLeads';

interface ChristmasGiftPopupProps {
  open: boolean;
  onClose: () => void;
}

type Share2027Choice = 'Yes, I would share' | 'Tell me more' | 'Not this year';

interface JoinSubmission {
  fullName: string;
  agencyName: string;
  email: string;
  website: string;
  shareChoice: Share2027Choice;
  message: string;
  submittedAt: string;
}

const COMBINED_VIDEO_SRC = '/assets/mols_christmas_reel_v3.mp4';
const SUBMISSION_STORAGE_KEY = 'mols_xmas_join_form_v1';

const VIDEO_CHAPTERS = [
  { id: 'wrap', label: '1. Sign up', time: 0 },
  { id: 'door', label: '2. List', time: 3.6 },
  { id: 'keys', label: '3. Cooperate', time: 7.0 },
  { id: 'end', label: '4. Close together', time: 10.6 },
] as const;

export const ChristmasGiftPopup: React.FC<ChristmasGiftPopupProps> = ({
  open,
  onClose,
}) => {
  const { setAppArea } = useNetwork();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(15.38);
  const [hasEnded, setHasEnded] = useState(false);

  // Join the network submission form state
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [shareChoice, setShareChoice] =
    useState<Share2027Choice>('Yes, I would share');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<JoinSubmission | null>(
    () => {
      try {
        const raw = window.localStorage.getItem(SUBMISSION_STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as JoinSubmission;
      } catch {
        return null;
      }
    }
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !videoRef.current) return;
    const el = videoRef.current;
    el.currentTime = 0;
    setCurrentTime(0);
    setHasEnded(false);
    const playPromise = el.play();
    if (playPromise) {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [open]);

  if (!open) return null;

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const isDoorSegment = currentTime >= 3.4 && currentTime < 6.8;
  const isKeysSegment = currentTime >= 6.8 && currentTime <= 10.3;
  const activeChapter =
    currentTime < 3.4
      ? 'wrap'
      : currentTime < 6.85
      ? 'door'
      : currentTime < 10.4
      ? 'keys'
      : 'end';

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.ended || hasEnded) {
      el.currentTime = 0;
      setHasEnded(false);
      void el.play();
      setIsPlaying(true);
      return;
    }
    if (el.paused) {
      void el.play();
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    setCurrentTime(0);
    setHasEnded(false);
    void el.play();
    setIsPlaying(true);
  };

  const jumpToTime = (time: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = time;
    setCurrentTime(time);
    setHasEnded(false);
    void el.play();
    setIsPlaying(true);
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    const trimmedAgency = agencyName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    if (trimmedAgency.length < 2) {
      setFormError('Please enter your agency or company name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid work email address.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitNetworkLead({
        fullName: trimmedName,
        agencyName: trimmedAgency,
        email: trimmedEmail,
        website: website.trim(),
        shareChoice,
        message: message.trim(),
      });

      const payload: JoinSubmission = {
        fullName: saved.fullName,
        agencyName: saved.agencyName,
        email: saved.email,
        website: saved.website,
        shareChoice: saved.shareChoice,
        message: saved.message,
        submittedAt: saved.createdAt,
      };

      try {
        window.localStorage.setItem(
          SUBMISSION_STORAGE_KEY,
          JSON.stringify(payload)
        );
      } catch {
        // ignore storage errors
      }

      setSubmittedData(payload);
    } catch {
      setFormError(
        'Could not send your request right now. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmission = () => {
    if (submittedData) {
      setFullName(submittedData.fullName);
      setAgencyName(submittedData.agencyName);
      setEmail(submittedData.email);
      setWebsite(submittedData.website ?? '');
      setShareChoice(submittedData.shareChoice);
      setMessage(submittedData.message);
    }
    setSubmittedData(null);
  };

  const handleGoToAgentPortal = () => {
    onClose();
    setAppArea('agent');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="christmas-gift-title"
      className="fixed inset-0 z-50 bg-[#071426]/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl bg-white border border-blue-200 rounded-2xl shadow-2xl overflow-hidden my-auto grid grid-cols-1 md:grid-cols-12 items-stretch">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pop-up"
          title="Close"
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-white text-[#102B4E] hover:bg-slate-100 border border-slate-300 shadow-md inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163A6B]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Combined 15.4s Video (Wrap -> Door Opening -> Keys Reveal -> Join End Screen) */}
        <div className="md:col-span-5 relative bg-[#09182E] flex flex-col justify-between min-h-[420px] sm:min-h-[500px] md:min-h-[580px] max-h-[62vh] md:max-h-[640px] overflow-hidden">
          <video
            ref={videoRef}
            src={COMBINED_VIDEO_SRC}
            autoPlay
            muted={isMuted}
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => {
              setIsPlaying(false);
              setHasEnded(true);
            }}
            className="w-full h-full object-cover object-center absolute inset-0"
          />

          {/* Minimal Top Controls */}
          <div className="relative z-10 p-4 pr-14 md:pr-4 pb-8 bg-gradient-to-b from-[#09182E]/80 via-[#09182E]/25 to-transparent flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-white/95">
              mols.network
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="w-8 h-8 rounded-full bg-[#09182E]/70 hover:bg-[#09182E] text-white inline-flex items-center justify-center transition-colors border border-white/20"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay combined video"
                className="w-8 h-8 rounded-full bg-[#09182E]/70 hover:bg-[#09182E] text-white inline-flex items-center justify-center transition-colors border border-white/20"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                className="w-8 h-8 rounded-full bg-[#09182E]/70 hover:bg-[#09182E] text-white inline-flex items-center justify-center transition-colors border border-white/20"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Bottom Scrim & Subtle Overlay Copy */}
          <div className="relative z-10 px-4 pt-12 pb-3.5 bg-gradient-to-t from-[#071426]/95 via-[#071426]/65 to-transparent space-y-2.5">
            {(isDoorSegment || isKeysSegment) && (
              <div className="text-center pb-1 transition-opacity duration-200">
                <p className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight [text-wrap:balance] drop-shadow-sm">
                  {isKeysSegment
                    ? 'Multiple Open Listing Service'
                    : 'Let’s let homes together'}
                </p>
              </div>
            )}

            {hasEnded && (
              <div className="flex justify-center pb-1">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A] bg-[#FFE699] hover:bg-white rounded-lg transition-colors shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Video</span>
                </button>
              </div>
            )}

            <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FFE699] transition-[width] duration-100 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
              {VIDEO_CHAPTERS.map((chap) => (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => jumpToTime(chap.time)}
                  className={`px-1.5 py-1 rounded transition-colors whitespace-nowrap ${
                    activeChapter === chap.id
                      ? 'text-[#FFE699] font-semibold bg-white/10'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {chap.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Clean Minimal Form */}
        <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5 bg-white">
          <div className="space-y-4">
            <div className="pb-3 pr-10 border-b border-slate-100">
              <h2
                id="christmas-gift-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#102B4E] leading-tight [text-wrap:balance]"
              >
                Merry Christmas, letting agents! 🎄
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              List your rental on{' '}
              <span className="font-semibold text-[#102B4E]">mols.network</span>,
              set the fee you’ll pay a cooperating agent, and work together to let
              it.
            </p>

            {submittedData ? (
              <div className="p-5 rounded-xl bg-[#F4F7FB] border border-blue-200 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Thank you — sent to the mols.network team</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-[#102B4E]">
                    {submittedData.fullName}
                  </strong>{' '}
                  · {submittedData.agencyName} · {submittedData.email}
                  {submittedData.website ? ` · ${submittedData.website}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleGoToAgentPortal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#163A6B] rounded-lg hover:bg-[#102B4E] transition-colors"
                  >
                    <span>Continue to Agent Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleEditSubmission}
                    className="px-3.5 py-2 text-xs font-semibold text-[#163A6B] bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitForm} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="xmas-full-name"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Your Name *
                    </label>
                    <input
                      id="xmas-full-name"
                      type="text"
                      required
                      maxLength={80}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Emma Clarke"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A6B]/30 focus:border-[#163A6B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="xmas-agency-name"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Agency / Company *
                    </label>
                    <input
                      id="xmas-agency-name"
                      type="text"
                      required
                      maxLength={100}
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="e.g. Kensington Lettings Ltd"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A6B]/30 focus:border-[#163A6B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="xmas-email"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Work Email *
                    </label>
                    <input
                      id="xmas-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@agency.co.uk"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A6B]/30 focus:border-[#163A6B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="xmas-website"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Website
                    </label>
                    <input
                      id="xmas-website"
                      type="text"
                      maxLength={120}
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://agency.co.uk"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A6B]/30 focus:border-[#163A6B]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-semibold text-slate-700">
                    Would you share a listing in 2027?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        'Yes, I would share',
                        'Tell me more',
                        'Not this year',
                      ] as Share2027Choice[]
                    ).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setShareChoice(option)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          shareChoice === option
                            ? 'bg-[#163A6B] text-white border-[#163A6B]'
                            : 'bg-white text-[#102B4E] border-blue-200 hover:bg-blue-50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="xmas-message"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    Message (optional)
                  </label>
                  <textarea
                    id="xmas-message"
                    rows={2}
                    maxLength={300}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any questions or notes..."
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#163A6B]/30 focus:border-[#163A6B]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#163A6B] rounded-xl hover:bg-[#102B4E] transition-colors disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>{submitting ? 'Sending...' : 'Join the Network'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
