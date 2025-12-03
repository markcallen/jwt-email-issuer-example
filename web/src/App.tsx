// web/src/App.tsx
import { useState, useEffect } from 'react';
import { useJwtToken } from 'jwt-email-issuer/react';
import './App.css';

import { OpenFeature, useBooleanFlagValue } from '@openfeature/react-sdk';

export default function App() {
  const serverUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

  const [email, setEmail] = useState('dev@example.com');
  const [result, setResult] = useState<string | null>(null);
  const { token, loading, error, fetchToken } = useJwtToken({
    serverUrl,
    email,
  });

  const experienceEnabled = useBooleanFlagValue('enable-experience', false);
  
  useEffect(() => {
    OpenFeature.setContext({ user_id: email })
      .catch((error) => {
        console.error('Error setting context:', error);
      });
  }, [email]);

  const login = async () => { await fetchToken(); };
  const checkFeature = async () => {
    if (!token) return;
    const res = await fetch(`${serverUrl}/api/experience`, { headers: { Authorization: `Bearer ${token}` } });
    setResult(await res.json());
  };

  
  return (
    <div className="app">
      <div className="card">
        <header>
          <h1>JWT Email Issuer Demo</h1>
          <p>Test feature flags with email-based targeting</p>
        </header>
        <div className="content">
          <label>Email for targeting</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter email" />
          {experienceEnabled && (
            <>
              <div className="buttons">
                <button className="primary" onClick={login} disabled={loading}>
                  {loading ? 'Issuing...' : 'Get Token'}
                </button>
                <button onClick={checkFeature} disabled={!token || loading}>Check Experience</button>
              </div>
              {error && <div className="error">⚠️ Token error: {String(error)}</div>}
              {token && !error && <div className="success">✓ Token issued</div>}
              {result && (
                <div>
                  <h3>API Response</h3>
                  <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
