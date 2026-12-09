import React from 'react';

const RELOAD_STORAGE_KEY = 'coincraft_chunk_reload_at';

export const isChunkLoadError = (error) => {
  const message = String(error?.message || error || '').toLowerCase();
  return (
    message.includes('failed to fetch dynamically imported module') ||
    message.includes('importing a module script failed') ||
    message.includes('loading chunk') ||
    message.includes('loading css chunk') ||
    message.includes('strict mime type checking')
  );
};

export const reloadOnceForChunkError = () => {
  try {
    const lastReload = Number(sessionStorage.getItem(RELOAD_STORAGE_KEY) || 0);
    const now = Date.now();
    if (!lastReload || now - lastReload > 15000) {
      sessionStorage.setItem(RELOAD_STORAGE_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // ignore sessionStorage errors
  }
  return false;
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    if (isChunkLoadError(error)) {
      reloadOnceForChunkError();
    }
  }

  handleHardReload = () => {
    try {
      sessionStorage.removeItem(RELOAD_STORAGE_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isChunkError = isChunkLoadError(this.state.error);
      return (
        <div className="min-h-screen bg-[#081526] text-[#F7FAFF] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#0D274D] border border-[#1E4578] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-panel">
            <div className="w-12 h-12 rounded-full bg-[#D62839]/15 border border-[#D62839]/40 text-[#D62839] flex items-center justify-center mx-auto text-xl font-bold">
              !
            </div>
            <h2 className="text-xl font-bold text-[#F7FAFF]">
              {isChunkError ? 'New CoinCraft Update Ready' : 'Something went wrong'}
            </h2>
            <p className="text-xs text-[#94B4DB] leading-relaxed">
              {isChunkError
                ? 'A newer version of CoinCraft was deployed while this tab was open. Reload to load the latest files.'
                : 'An unexpected error occurred while rendering this view. Reloading the page usually resolves it.'}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleHardReload}
                className="px-5 py-2.5 rounded-xl bg-[#D62839] hover:bg-[#BA1E2E] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2.5 rounded-xl border border-[#1E4578] hover:bg-[#12325E] text-[#F7FAFF] text-xs font-semibold transition-colors"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
