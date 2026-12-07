export interface ApiResponseResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 60_000
): Promise<ApiResponseResult<T>> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const rawText = await response.text();
    let parsed: unknown = null;
    if (rawText.trim()) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const serverErr =
        parsed &&
        typeof parsed === 'object' &&
        typeof (parsed as { error?: unknown }).error === 'string'
          ? (parsed as { error: string }).error
          : `Request failed with HTTP ${response.status}.`;
      return { ok: false, status: response.status, error: serverErr };
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        ok: false,
        status: response.status,
        error: 'Server returned an unexpected non-JSON response.',
      };
    }

    return { ok: true, status: response.status, data: parsed as T };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        status: 408,
        error: 'Request timed out before the server responded. Please retry.',
      };
    }
    return {
      ok: false,
      status: 0,
      error: 'Network error communicating with CareerPilot server.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
