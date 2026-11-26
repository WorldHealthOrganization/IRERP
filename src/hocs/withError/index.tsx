import ErrorElements from '@pages/errorElements';
import React from 'react';

function withErrorBoundary<P>(WrappedComponent: React.ComponentType<P>) {
  return class ErrorBoundary extends React.Component<
    P,
    { hasError: boolean; error: unknown }
  > {
    constructor(props: P) {
      super(props);
      this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: unknown) {
      return { hasError: true, error };
    }

    componentDidCatch(error: unknown, errorInfo: React.ErrorInfo) {
      if (import.meta.env.DEV) {
        console.error('Caught by withErrorBoundary:', error, errorInfo);
      }
    }

    render() {
      if (this.state.hasError) {
        return (
          <>
            {JSON.stringify(this.state.error)}
            <ErrorElements />
          </>
        );
      }
      return <WrappedComponent {...this.props} />;
    }
  };
}

export default withErrorBoundary;
