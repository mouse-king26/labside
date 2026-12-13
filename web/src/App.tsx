import styles from './styles.css?inline';
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { api, setUnauthorizedHandler, type Me } from './api';
import Layout from './components/Layout';
import CardPage from './pages/CardPage';
import LoginPage from './pages/LoginPage';
import SettingsPage from './pages/SettingsPage';
import XpPage from './pages/XpPage';

const Brain = lazy(() => import('./workshop/App'));
const Camp = lazy(() => import('./camp/Camp'));
const Workshop = lazy(() => import('./camp/Workshop'));
import { topics } from './camp/topics';
import { worldScenes, world as worldMaterial } from './camp/data/world';
import { robotScenes, robot as robotMaterial } from './camp/data/robot';
import { energyScenes, energy as energyMaterial } from './camp/data/energy';

const workshopRoutes = [
  { topic: topics[1]!, material: worldMaterial, scenes: worldScenes },
  { topic: topics[2]!, material: robotMaterial, scenes: robotScenes },
  { topic: topics[3]!, material: energyMaterial, scenes: energyScenes },
];

function Splash() {
  return (
    <div className="splash">
      <div className="splash__mark" aria-hidden="true" />
      <p>LabSide</p>
    </div>
  );
}

function ReturnToActivity() {
  const { state } = useLocation();
  const target = state?.from;
  const allowed = ['/activity', ...topics.map(topic => '/activity' + topic.path)];
  return <Navigate to={allowed.includes(target) ? target : '/'} replace />;
}

const oldPaths = [
  <Route key="camp" path="/labside" element={<Navigate to="/activity" replace />} />,
  ...topics.map(t => <Route key={t.path} path={t.path} element={<Navigate to={'/activity'+t.path} replace />} />),
];

function SignIn() {
  const { pathname } = useLocation();
  return <Navigate to="/login" state={{ from: pathname }} replace />;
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
          {oldPaths}
          <Route path="/login" element={<ReturnToActivity />} />
          <Route path="/activity" element={<Suspense fallback={<Splash />}><Camp /></Suspense>} />
          <Route path="/activity/bci" element={<Suspense fallback={<Splash />}><Brain key={me.username} username={me.username} /></Suspense>} />
          {workshopRoutes.map(({ topic, material, scenes }) => (
            <Route
              key={topic.path}
              path={'/activity' + topic.path}
              element={
                <Suspense fallback={<Splash />}>
                  <Workshop key={me.username + topic.path} username={me.username} topic={topic} material={material} scenes={scenes} />
                </Suspense>
              }
            />
          ))}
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
          {oldPaths}
          <Route path="/login" element={<><style>{styles}</style><LoginPage onLogin={setMe} /></>} />
          <Route path="*" element={<SignIn />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
