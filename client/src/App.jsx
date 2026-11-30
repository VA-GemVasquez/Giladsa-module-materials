import { useState, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import MobileBottomNav from './components/MobileBottomNav';
import { LogoPreloader, PageTransition } from './components/Motion';
import Home from './pages/Home';
import Lessons from './pages/Lessons';
import LessonDetails from './pages/LessonDetails';
import AddLesson from './pages/AddLesson';
import EditLesson from './pages/EditLesson';
import Modules from './pages/Modules';
import NotFound from './pages/NotFound';

export default function App() {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((type, message) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ type, message });
    timerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

  return (
    <BrowserRouter>
      <LogoPreloader />
      <div className="pb-16 md:pb-0" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--paper)' }}>
        <Navbar />
        <main
          className="page-shell-container"
          style={{
            flex: 1,
            paddingTop: 48,
            paddingBottom: 48,
          }}
        >
          <PageTransition>
            {(displayLocation) => (
              <Routes location={displayLocation}>
                <Route path="/" element={<Home />} />
                <Route path="/lessons" element={<Lessons showToast={showToast} />} />
                <Route path="/lessons/add" element={<AddLesson showToast={showToast} />} />
                <Route path="/lessons/:id" element={<LessonDetails showToast={showToast} />} />
                <Route path="/lessons/:id/edit" element={<EditLesson showToast={showToast} />} />
                <Route path="/levels" element={<Modules showToast={showToast} />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            )}
          </PageTransition>
        </main>
        <Footer />
        <MobileBottomNav />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </BrowserRouter>
  );
}
