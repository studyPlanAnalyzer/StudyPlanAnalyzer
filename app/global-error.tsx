'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/monitoring/client';

// Shown when the root layout itself fails, in place of the whole page. The
// app's stylesheet may not be loaded here, so it carries its own styles.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
    reportClientError(error, 'layout');
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FAF9F6',
          color: '#000',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          textAlign: 'center',
        }}
      >
        <title>Something went wrong</title>
        <main style={{ maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>Something went wrong</h1>
          <p style={{ color: '#65615D', lineHeight: 1.6, margin: '12px 0 24px' }}>
            We hit an unexpected problem. Please try again.
          </p>
          <button
            onClick={retry}
            style={{
              padding: '14px 28px',
              border: 0,
              borderRadius: 999,
              background: '#000',
              color: '#fff',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
