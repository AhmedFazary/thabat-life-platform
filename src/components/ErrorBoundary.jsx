import React from 'react';

// استرداد صامت: لو حصل خطأ في الرسم بنحاول تاني مرة واحدة، ولو فشل برضه مش بنعرض رسالة خطأ خالص.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false, retried: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    if (this.state.retried) return;
    this.setState({ retried: true });
    setTimeout(() => { this.setState({ failed: false }); }, 300);
  }

  render() {
    if (this.state.failed && !this.state.retried) return null;
    if (this.state.failed) return null;
    return this.props.children;
  }
}
