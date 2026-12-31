import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080A] px-6 text-center text-white">
          <img
            src="/images/panther-logo.jpg"
            alt="PANTHER"
            className="h-20 w-20 rounded-2xl object-cover ring-1 ring-[#C89D3C]/50"
          />
          <h1 className="mt-5 text-lg font-bold tracking-wider uppercase">
            Something went wrong loading the store
          </h1>
          <p className="mt-2 max-w-xs text-xs text-stone-400">
            Tap below to refresh, or open the link directly in Chrome or Safari.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-[#C89D3C] px-6 py-2.5 text-xs font-bold text-[#08080A] uppercase"
          >
            Reload Store
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
