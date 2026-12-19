import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { primeVoices, unlockAudio } from "./audio";
import { AboutPage, ParentHome, ParentLayout, PrivacyPage, TopicPage } from "./parents";
import { AnlautGame, ChildHome, CountGame, FormGame, HouseGame, NotFound, ReadGame, SilbenGame, SumGame } from "./play";

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

export default function App() {
  useEffect(() => {
    primeVoices();
  }, []);
  return (
    <div onPointerDown={unlockAudio}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<ChildHome />} />
        <Route path="/play/anlaut" element={<AnlautGame />} />
        <Route path="/play/silben" element={<SilbenGame />} />
        <Route path="/play/lesen" element={<ReadGame />} />
        <Route path="/play/wie-viele" element={<CountGame />} />
        <Route path="/play/zahlenhaus" element={<HouseGame />} />
        <Route path="/play/rechnen" element={<SumGame />} />
        <Route path="/play/formen" element={<FormGame />} />
        <Route path="/parents" element={<ParentLayout />}>
          <Route index element={<ParentHome />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path=":subject/:topicId" element={<TopicPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
