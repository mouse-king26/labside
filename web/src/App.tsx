import styles from './styles.css?inline';
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { api, setUnauthorizedHandler, type Me } from './api';
import Layout from './components/Layout';
import CardPage from './pages/CardPage';
import LoginPage from './pages/LoginPage';
import SettingsPage from './pages/SettingsPage';
import XpPage from './pages/XpPage';

const Workshop = lazy(() => import('./workshop/App'));

function Splash() {
  return (
    <div className="splash">
      <div className="splash__mark" aria-hidden="true" />
      <p>LabSide</p>
    </div>
  );
}

export default function App() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnauthorizedHandler(() => setMe(null));
    api
      .me()
      .then(setMe)
      .catch(() => setMe(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <><style>{styles}</style><Splash /></>;

  return (
    <BrowserRouter>
      {me ? (
        <Routes>
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/activity" element={<Suspense fallback={<Splash />}><Workshop username={me.username} /></Suspense>} />
          <Route element={<><style>{styles}</style><Layout me={me} /></>}>
            <Route index element={<CardPage me={me} />} />
            <Route path="xp" element={<XpPage />} />
            <Route
              path="settings"
              element={<SettingsPage me={me} onUpdate={setMe} onLogout={() => setMe(null)} />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      ) : (
        <Routes>
          <Route path="/login" element={<><style>{styles}</style><LoginPage onLogin={setMe} /></>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
