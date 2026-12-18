import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'حدث خطأ غير متوقع' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div dir="rtl" className="min-h-screen bg-sand-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl border border-danger-200 bg-card p-7 text-center shadow-xl space-y-4">
            <h1 className="text-xl font-bold text-danger-700">حدث خطأ أثناء عرض الصفحة</h1>
            <p className="text-xs text-ink-muted">{this.state.errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-500"
            >
              إعادة تحميل التطبيق
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
