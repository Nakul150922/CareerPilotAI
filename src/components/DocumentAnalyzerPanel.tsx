import { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { fetchJsonWithTimeout } from '../lib/apiClient.ts';
import { exportDocumentAnalysisPdf } from '../lib/pdfExport.ts';
import {
  hasValidDocumentMagicBytes,
  type DocumentAnalysisPayloadData,
} from '../lib/validators.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  FieldLabel,
  LoadingSkeleton,
  SurfaceCard,
  TextArea,
  TextInput,
} from './ui.tsx';

interface DocAnalysisPayload {
  docId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  transport: 'inlineData' | 'filesApi';
  model: string;
  analysis: DocumentAnalysisPayloadData;
}

interface QAMessage {
  id: string;
  question: string;
  answer: string;
}

const ACCEPTED_EXTENSIONS = '.pdf,.docx,.xlsx,.pptx';
const MAX_CLIENT_BYTES = 20 * 1024 * 1024;

function resolveClientDocMime(fileName: string): string | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.xlsx')) {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }
  if (lower.endsWith('.pptx')) {
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  }
  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function DocumentAnalyzerPanel() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [focusPrompt, setFocusPrompt] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocAnalysisPayload | null>(null);

  const [qaInput, setQaInput] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [qaHistory, setQaHistory] = useState<QAMessage[]>([]);

  const handleFilePick = async (file: File | null) => {
    setError(null);
    setQaError(null);
    if (!file) return;

    const expectedMime = resolveClientDocMime(file.name);
    if (!expectedMime) {
      setError('Please select a PDF (.pdf), Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) file.');
      return;
    }
    if (file.size === 0) {
      setError('The selected file is empty (0 bytes) and cannot be analyzed.');
      return;
    }
    if (file.size > MAX_CLIENT_BYTES) {
      setError('File exceeds the 20 MB analysis limit.');
      return;
    }

    try {
      const headerBuffer = await file.slice(0, 16).arrayBuffer();
      if (!hasValidDocumentMagicBytes(expectedMime, new Uint8Array(headerBuffer))) {
        setError(
          'File header check failed. Please ensure the file is a genuine, uncorrupted PDF, DOCX, XLSX, or PPTX document.'
        );
        return;
      }
    } catch {
      setError('Unable to verify the selected file header.');
      return;
    }

    setSelectedFile(file);
    setResult(null);
    setQaHistory([]);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setAnalyzing(true);
    setError(null);
    setQaError(null);

    let dataBase64: string;
    try {
      dataBase64 = await readFileAsBase64(selectedFile);
    } catch {
      setError('Unable to read the selected file from disk.');
      setAnalyzing(false);
      return;
    }

    const res = await fetchJsonWithTimeout<DocAnalysisPayload>(
      '/api/docs/analyze',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFile.name,
          mimeType: selectedFile.type,
          dataBase64,
          focusPrompt: focusPrompt.trim(),
        }),
      },
      75_000
    );

    if (!res.ok || !res.data || !res.data.analysis?.executiveSummary) {
      setError(res.error || 'Unable to analyze document.');
      setResult(null);
    } else {
      setResult(res.data);
      setQaHistory([]);
    }
    setAnalyzing(false);
  };

  const handleAskFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result || !qaInput.trim()) return;

    const question = qaInput.trim();
    setQaLoading(true);
    setQaError(null);

    const res = await fetchJsonWithTimeout<{ answer: string }>(
      '/api/docs/ask',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          docId: result.docId,
          question,
          history: qaHistory.map((h) => ({ question: h.question, answer: h.answer })),
        }),
      },
      55_000
    );

    if (!res.ok || !res.data?.answer) {
      setQaError(res.error || 'Unable to answer follow-up question.');
    } else {
      setQaHistory((prev) => [
        ...prev,
        { id: `qa-${Date.now()}`, question, answer: res.data!.answer },
      ]);
      setQaInput('');
    }
    setQaLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Upload & Analysis Controls */}
      <SurfaceCard className="lg:col-span-5">
        <form onSubmit={handleAnalyze} className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
              Document &amp; File Intelligence
            </h2>
            <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
              Upload offer letters, resumes, compensation spreadsheets, or role decks (.pdf, .docx,
              .xlsx, .pptx) for structured extraction and grounded Q&amp;A.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_EXTENSIONS}
            onChange={(e) => void handleFilePick(e.target.files?.[0] ?? null)}
            className="sr-only"
            id="cp-doc-upload"
          />

          {!selectedFile ? (
            <label
              htmlFor="cp-doc-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                void handleFilePick(e.dataTransfer.files?.[0] ?? null);
              }}
              className={`flex flex-col items-center justify-center gap-2.5 border border-dashed rounded-md px-4 py-8 text-center cursor-pointer transition-colors ${
                isDragOver
                  ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)]/30'
                  : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)] hover:border-[var(--cp-accent)]'
              }`}
            >
              <Upload className="h-5 w-5 text-[var(--cp-accent)]" />
              <div className="text-xs font-medium text-[var(--cp-text-primary)]">
                Click to select or drop a document here
              </div>
              <div className="font-mono-tabular text-[11px] text-[var(--cp-text-muted)]">
                PDF · DOCX · XLSX · PPTX · Max 20 MB
              </div>
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]">
              <div className="flex items-center gap-3 min-w-0">
                {selectedFile.name.toLowerCase().endsWith('.xlsx') ? (
                  <FileSpreadsheet className="h-5 w-5 text-[var(--cp-accent)] shrink-0" />
                ) : (
                  <FileText className="h-5 w-5 text-[var(--cp-accent)] shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--cp-text-primary)] truncate">
                    {selectedFile.name}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-[var(--cp-text-muted)]">
                    {formatBytes(selectedFile.size)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setResult(null);
                  setQaHistory([]);
                  setError(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Remove selected file"
                className="p-1.5 rounded text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="space-y-1.5">
            <FieldLabel htmlFor="cp-doc-focus">Extraction Focus (optional)</FieldLabel>
            <TextArea
              id="cp-doc-focus"
              rows={3}
              value={focusPrompt}
              onChange={(e) => setFocusPrompt(e.target.value)}
              placeholder="Example: Extract base compensation, equity vesting schedule, bonus contingencies, and non-compete terms."
              className="text-xs sm:text-sm"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!selectedFile || analyzing}
            className="w-full"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing File...</span>
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                <span>Summarize &amp; Extract Data</span>
              </>
            )}
          </Button>
        </form>
      </SurfaceCard>

      {/* Right: Output & Grounded Q&A */}
      <div className="lg:col-span-7 space-y-6 min-w-0">
        {analyzing && <LoadingSkeleton variant="brief" ariaLabel="Analyzing uploaded document" />}

        {!analyzing && error && (
          <FeedbackBanner tone="error" title="Document Analysis Failed">
            {error}
          </FeedbackBanner>
        )}

        {!analyzing && !error && !result && (
          <EmptyState
            title="Extracted summary & tables appear here"
            description="Upload a career document, offer letter, compensation workbook, or presentation deck to inspect verified key points, structured figures, and ask grounded questions."
          />
        )}

        {!analyzing && result && (
          <SurfaceCard padding="spacious" className="space-y-6">
            <div className="pb-4 border-b border-[var(--cp-border-hairline)] flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="font-mono-tabular text-xs text-[var(--cp-text-muted)] break-all">
                  {result.analysis.documentCategory} · {result.analysis.documentType} ·{' '}
                  {result.fileName} · {formatBytes(result.sizeBytes)}
                </div>
                <h3 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
                  {result.analysis.documentTitle}
                </h3>
                {result.analysis.extractionNote && (
                  <div className="text-[11px] text-[var(--cp-status-verified)]">
                    {result.analysis.extractionNote}
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={exportingPdf}
                onClick={async () => {
                  setExportingPdf(true);
                  try {
                    await exportDocumentAnalysisPdf({
                      fileName: result.fileName,
                      sizeLabel: formatBytes(result.sizeBytes),
                      analysis: result.analysis,
                      qaHistory,
                    });
                  } catch {
                    setError('Unable to generate PDF export in this browser.');
                  } finally {
                    setExportingPdf(false);
                  }
                }}
              >
                {exportingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{exportingPdf ? 'Preparing PDF...' : 'Save as PDF'}</span>
              </Button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                Executive Summary
              </div>
              <p className="text-sm text-[var(--cp-text-primary)] leading-relaxed">
                {result.analysis.executiveSummary}
              </p>
            </div>

            {result.analysis.keyPoints.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--cp-text-muted)]">Key Points</div>
                <ul className="space-y-1.5 text-sm text-[var(--cp-text-secondary)]">
                  {result.analysis.keyPoints.map((pt, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span className="font-mono-tabular text-xs text-[var(--cp-accent)] mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.analysis.structuredData.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                  Extracted Structured Data
                </div>
                <div className="overflow-x-auto border border-[var(--cp-border-hairline)] rounded-md">
                  <table className="w-full min-w-[540px] text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-muted)]">
                        <th className="py-2.5 px-3 font-medium">Category</th>
                        <th className="py-2.5 px-3 font-medium">Field</th>
                        <th className="py-2.5 px-3 font-medium">Value</th>
                        <th className="py-2.5 px-3 font-medium">Reference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--cp-border-hairline)]">
                      {result.analysis.structuredData.map((row, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 text-[var(--cp-text-secondary)]">
                            {row.category}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[var(--cp-text-primary)]">
                            {row.label}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-[var(--cp-text-primary)]">
                            {row.value}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--cp-text-muted)]">
                            {row.sourceNote}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.analysis.recommendedNextActions.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[var(--cp-border-hairline)]">
                <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                  Recommended Next Actions
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--cp-text-secondary)]">
                  {result.analysis.recommendedNextActions.map((act, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span className="font-mono-tabular text-xs text-[var(--cp-accent)] mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.analysis.risksAndCaveats.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[var(--cp-border-hairline)]">
                <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                  Ambiguities &amp; Verification Caveats
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)]">
                  {result.analysis.risksAndCaveats.map((risk, idx) => (
                    <li key={idx}>— {risk}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.analysis.missingOrUnverifiedDetails.length > 0 && (
              <div className="p-3.5 rounded bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-1.5">
                <div className="text-xs font-semibold text-[var(--cp-status-estimate)]">
                  Missing or Unverified Details
                </div>
                <ul className="space-y-1 text-xs text-[var(--cp-text-secondary)]">
                  {result.analysis.missingOrUnverifiedDetails.map((item, idx) => (
                    <li key={idx}>— {item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Grounded Follow-up Q&A */}
            <div className="pt-5 border-t border-[var(--cp-border-hairline)] space-y-4">
              <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                Ask Follow-Up Questions About This File
              </div>

              {qaHistory.length > 0 && (
                <div className="space-y-3">
                  {qaHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-md bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                        {item.question}
                      </div>
                      <div className="text-xs sm:text-sm text-[var(--cp-text-secondary)] leading-relaxed whitespace-pre-wrap">
                        {item.answer}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {qaError && <FeedbackBanner tone="error">{qaError}</FeedbackBanner>}

              <form onSubmit={handleAskFollowup} className="flex flex-col sm:flex-row gap-2">
                <TextInput
                  type="text"
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Ask a question grounded strictly in this uploaded file..."
                  aria-label="Follow-up question about uploaded file"
                  className="flex-1 min-w-0 text-xs sm:text-sm"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={qaLoading || !qaInput.trim()}
                  className="min-h-[38px]"
                >
                  {qaLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Ask</span>
                </Button>
              </form>
            </div>
          </SurfaceCard>
        )}
      </div>
    </div>
  );
}
