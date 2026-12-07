import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  Check,
  Image as ImageIcon,
  Loader2,
  Mic,
  RotateCcw,
  Search,
  Square,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { fetchJsonWithTimeout } from '../lib/apiClient.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  InfoTooltip,
  LoadingSkeleton,
  SurfaceCard,
  TextArea,
} from './ui.tsx';

interface SemanticMatchResult {
  careerId: string;
  title: string;
  domain: string;
  summary: string;
  remoteFeasibility: string;
  educationLevel: string;
  topSkills: string[];
  matchedSignals?: string[];
  qualificationBarrier?: string;
  similarity: number;
}

interface SearchResponsePayload {
  model: string;
  modalitiesUsed: string[];
  dimensions: number;
  eligibilityDisclaimer?: string;
  results: SemanticMatchResult[];
}

const SAMPLE_QUERIES = [
  'Diagnosing distributed backend latency, writing architecture RFCs, and avoiding sales travel',
  'Blending healthcare workflow operations with SQL modeling and data integrity governance',
  'Designing accessible product interfaces, design systems, and qualitative usability research',
];

function readAsBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = typeof reader.result === 'string' ? reader.result : '';
      const comma = str.indexOf(',');
      resolve(comma !== -1 ? str.slice(comma + 1) : str);
    };
    reader.onerror = () => reject(new Error('Failed to read media file.'));
    reader.readAsDataURL(blob);
  });
}

export function SemanticMatchPanel() {
  const { compareCareerIds, openCareerProfile, toggleCompareCareer } = useWorkspace();

  const [queryText, setQueryText] = useState('');
  const [imageFile, setImageFile] = useState<{
    name: string;
    mimeType: string;
    dataBase64: string;
    previewUrl: string;
  } | null>(null);
  const [audioClip, setAudioClip] = useState<{
    name: string;
    mimeType: string;
    dataBase64: string;
  } | null>(null);

  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchData, setMatchData] = useState<SearchResponsePayload | null>(null);

  useEffect(() => {
    const url = imageFile?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageFile?.previewUrl]);

  useEffect(() => {
    return () => {
      const rec = mediaRecorderRef.current;
      if (rec && rec.state !== 'inactive') {
        rec.stop();
      }
    };
  }, []);

  const handleImagePick = async (file: File | null) => {
    setError(null);
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please choose a PNG, JPEG, or WEBP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB.');
      return;
    }
    try {
      const dataBase64 = await readAsBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setImageFile({ name: file.name, mimeType: file.type, dataBase64, previewUrl });
    } catch {
      setError('Unable to read the selected image file.');
    }
  };

  const handleAudioPick = async (file: File | null) => {
    setError(null);
    if (!file) return;
    const allowed = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/webm',
      'audio/ogg',
      'audio/mp4',
    ];
    if (!allowed.includes(file.type)) {
      setError('Please choose an MP3, WAV, WEBM, OGG, or M4A/MP4 audio clip.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Audio clip must be under 10 MB.');
      return;
    }
    try {
      const dataBase64 = await readAsBase64(file);
      setAudioClip({ name: file.name, mimeType: file.type, dataBase64 });
    } catch {
      setError('Unable to read the selected audio file.');
    }
  };

  const toggleRecording = async () => {
    setError(null);
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is unavailable in this browser; upload an audio file instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/ogg';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        try {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          const dataBase64 = await readAsBase64(blob);
          setAudioClip({
            name: `Voice note (${Math.max(1, Math.round(blob.size / 1024))} KB)`,
            mimeType,
            dataBase64,
          });
        } catch {
          setError('Unable to process the recorded voice note.');
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Microphone permission was denied or unavailable.');
    }
  };

  const handleReset = () => {
    setQueryText('');
    setImageFile(null);
    setAudioClip(null);
    setMatchData(null);
    setError(null);
  };

  const handleRunMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    if (!trimmed && !imageFile && !audioClip) return;
    if (trimmed.length > 0 && trimmed.length < 3 && !imageFile && !audioClip) {
      setError('Enter at least 3 characters or attach an image/audio clip to run matching.');
      return;
    }

    setLoading(true);
    setError(null);
    const res = await fetchJsonWithTimeout<SearchResponsePayload>(
      '/api/match/search',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queryText: trimmed,
          image: imageFile
            ? { mimeType: imageFile.mimeType, dataBase64: imageFile.dataBase64 }
            : undefined,
          audio: audioClip
            ? { mimeType: audioClip.mimeType, dataBase64: audioClip.dataBase64 }
            : undefined,
        }),
      },
      60_000
    );

    if (!res.ok || !res.data || !Array.isArray(res.data.results)) {
      setError(res.error || 'Unable to compute semantic embeddings.');
      setMatchData(null);
    } else {
      setMatchData(res.data);
    }
    setLoading(false);
  };

  const hasInputs = Boolean(queryText.trim() || imageFile || audioClip || matchData);

  return (
    <div className="space-y-8">
      <SurfaceCard>
        <form onSubmit={handleRunMatch} className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5">
                <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
                  Multimodal Semantic Career Matcher
                </h2>
                <InfoTooltip
                  label="How semantic matching works"
                  text="Encodes your text, image, and audio inputs into shared Gemini embedding vectors and ranks occupational dossiers by L2-normalized cosine similarity."
                />
              </div>
              <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                Describe your experience, attach a portfolio or architecture image, or record/upload
                an audio note. Career profiles are ranked server-side by cosine similarity in shared
                embedding space.
              </p>
            </div>
            {hasInputs && (
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </Button>
            )}
          </div>

          <TextArea
            rows={3}
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Example: I enjoy diagnosing distributed service latency, writing architecture specs, and avoiding heavy customer-facing sales travel..."
            aria-label="Semantic career description"
          />

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-[var(--cp-text-muted)] mr-1">
              Examples:
            </span>
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQueryText(sample)}
                className="px-2.5 py-1 text-[11px] rounded border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-secondary)] hover:border-[var(--cp-border-strong)] hover:text-[var(--cp-text-primary)] text-left cursor-pointer"
              >
                {sample.length > 56 ? `${sample.slice(0, 56)}…` : sample}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-2 min-h-[38px] text-xs font-medium rounded-md border border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-primary)] hover:bg-[var(--cp-bg-subtle)] cursor-pointer whitespace-nowrap">
              <ImageIcon className="h-3.5 w-3.5 text-[var(--cp-accent)]" />
              <span>Attach Image</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void handleImagePick(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <label className="inline-flex items-center gap-2 px-3 py-2 min-h-[38px] text-xs font-medium rounded-md border border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-primary)] hover:bg-[var(--cp-bg-subtle)] cursor-pointer whitespace-nowrap">
              <AudioLines className="h-3.5 w-3.5 text-[var(--cp-accent)]" />
              <span>Upload Audio</span>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3,audio/wav,audio/webm,audio/ogg,audio/mp4"
                onChange={(e) => void handleAudioPick(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <Button
              variant={recording ? 'danger' : 'outline'}
              size="sm"
              onClick={() => void toggleRecording()}
              className="min-h-[38px]"
            >
              {recording ? (
                <>
                  <Square className="h-3.5 w-3.5" />
                  <span>Stop Recording</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-[var(--cp-accent)]" />
                  <span>Record Voice Note</span>
                </>
              )}
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading || (!queryText.trim() && !imageFile && !audioClip)}
              className="w-full sm:w-auto sm:ml-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Ranking Matches...</span>
                </>
              ) : (
                <>
                  <Search className="h-3.5 w-3.5" />
                  <span>Rank by Similarity</span>
                </>
              )}
            </Button>
          </div>

          {(imageFile || audioClip) && (
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[var(--cp-border-hairline)]">
              {imageFile && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-xs">
                  <img
                    src={imageFile.previewUrl}
                    alt={imageFile.name}
                    className="h-6 w-6 rounded object-cover"
                  />
                  <span className="max-w-[160px] truncate">{imageFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    aria-label="Remove image"
                    className="text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              {audioClip && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-xs">
                  <AudioLines className="h-3.5 w-3.5 text-[var(--cp-accent)]" />
                  <span className="max-w-[180px] truncate">{audioClip.name}</span>
                  <button
                    type="button"
                    onClick={() => setAudioClip(null)}
                    aria-label="Remove audio clip"
                    className="text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </form>
      </SurfaceCard>

      {error && (
        <FeedbackBanner tone="error" title="Semantic Matching Failed">
          {error}
        </FeedbackBanner>
      )}

      {loading && <LoadingSkeleton variant="cards" ariaLabel="Computing semantic career similarity" />}

      {!loading && !error && !matchData && (
        <EmptyState
          title="Semantic similarity rankings appear here"
          description="Combine text notes, portfolio screenshots, or voice memos above. Every occupation is scored against the same embedding vector so you can inspect top matches and add them directly to your comparison matrix."
        />
      )}

      {!loading && matchData && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] space-y-1">
            <div className="font-mono-tabular text-xs text-[var(--cp-text-muted)]">
              Modalities: {matchData.modalitiesUsed.join(' + ')} · {matchData.dimensions}-dim vectors ·{' '}
              {matchData.results.length} careers ranked by cosine similarity
            </div>
            <p className="text-xs text-[var(--cp-text-secondary)]">
              {matchData.eligibilityDisclaimer ||
                'Cosine similarity measures topical proximity between your input and career descriptions—it does not verify job eligibility, credentials, or licensure.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {matchData.results.map((item, idx) => {
              const isCompared = compareCareerIds.includes(item.careerId);

              return (
                <SurfaceCard key={item.careerId} className="flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[var(--cp-text-muted)]">
                        #{idx + 1} · {item.domain} · {item.remoteFeasibility} Remote
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--cp-accent)]">
                        {item.similarity.toFixed(3)} cosine
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
                      <button
                        type="button"
                        onClick={() => openCareerProfile(item.careerId)}
                        className="text-left hover:text-[var(--cp-accent)] cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </h3>

                    <p className="text-xs sm:text-sm text-[var(--cp-text-secondary)] leading-relaxed">
                      {item.summary}
                    </p>

                    <div className="space-y-1 text-xs text-[var(--cp-text-muted)]">
                      <div>Core competencies: {item.topSkills.join(' · ')}</div>
                      {item.matchedSignals && item.matchedSignals.length > 0 && (
                        <div className="text-[var(--cp-status-verified)]">
                          Matched query signals: {item.matchedSignals.join(' · ')}
                        </div>
                      )}
                      <div>
                        Qualification baseline: {item.qualificationBarrier || item.educationLevel}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--cp-border-hairline)] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleCompareCareer(item.careerId)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                        isCompared
                          ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)] text-[var(--cp-text-primary)]'
                          : 'border-[var(--cp-border-hairline)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] hover:border-[var(--cp-border-strong)]'
                      }`}
                    >
                      {isCompared && <Check className="h-3.5 w-3.5 text-[var(--cp-accent)]" />}
                      <span>{isCompared ? 'In Comparison' : 'Add to Compare'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openCareerProfile(item.careerId)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Read Full Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
