export interface UpdateConfig {
  versionCode: number;
  versionName: string;
  downloadUrl: string;
  fileName: string;
  releaseNotes: string;
  forceUpdate: boolean;
}

export const DEFAULT_UPDATE_CONFIG: UpdateConfig = {
  versionCode: 0,
  versionName: '',
  downloadUrl: '',
  fileName: 'Hovie.apk',
  releaseNotes: 'Direct install with offline watch support.',
  forceUpdate: false,
};

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function extractFileName(url: string): string {
  try {
    const parsed = new URL(url);
    const segment = parsed.pathname.split('/').filter(Boolean).pop() ?? '';
    if (segment.toLowerCase().endsWith('.apk')) {
      return decodeURIComponent(segment).slice(0, 128);
    }
  } catch {
    // Fall back to default filename
  }
  return DEFAULT_UPDATE_CONFIG.fileName;
}

interface RawUpdateJson {
  versionCode?: unknown;
  versionName?: unknown;
  apk_url?: unknown;
  downloadUrl?: unknown;
  apkUrl?: unknown;
  fileName?: unknown;
  releaseNotes?: unknown;
  forceUpdate?: unknown;
}

export async function fetchUpdateConfig(): Promise<UpdateConfig> {
  try {
    const res = await fetch('/update.json', { cache: 'no-store' });
    if (!res.ok) return DEFAULT_UPDATE_CONFIG;

    const raw = (await res.json()) as RawUpdateJson;
    const candidateUrl =
      typeof raw.apk_url === 'string'
        ? raw.apk_url.trim()
        : typeof raw.downloadUrl === 'string'
          ? raw.downloadUrl.trim()
          : typeof raw.apkUrl === 'string'
            ? raw.apkUrl.trim()
            : '';
    const downloadUrl = candidateUrl && isValidHttpUrl(candidateUrl) ? candidateUrl : '';

    const explicitName =
      typeof raw.fileName === 'string' && raw.fileName.trim().length > 0
        ? raw.fileName.trim().slice(0, 128)
        : '';
    const fileName = explicitName || (downloadUrl ? extractFileName(downloadUrl) : DEFAULT_UPDATE_CONFIG.fileName);

    return {
      versionCode: typeof raw.versionCode === 'number' && Number.isFinite(raw.versionCode) ? raw.versionCode : 0,
      versionName: typeof raw.versionName === 'string' ? raw.versionName.trim().slice(0, 32) : '',
      downloadUrl,
      fileName,
      releaseNotes:
        typeof raw.releaseNotes === 'string' && raw.releaseNotes.trim().length > 0
          ? raw.releaseNotes.trim().slice(0, 240)
          : DEFAULT_UPDATE_CONFIG.releaseNotes,
      forceUpdate: Boolean(raw.forceUpdate),
    };
  } catch {
    return DEFAULT_UPDATE_CONFIG;
  }
}
