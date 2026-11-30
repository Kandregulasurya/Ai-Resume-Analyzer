import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Home } from "./Pages/Home";
import { InputDate } from "./Pages/InputDate";
import { Result } from "./Pages/Result";
import { NotFound } from "./Pages/NotFound";
import { ErrorBoundary } from "./Components/ErrorBoundary";
import { useScrollReveal } from "./hooks/useScrollReveal";
import "./App.css";

const ScrollManager = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
};

function App() {
  useScrollReveal();

  return (
    <ErrorBoundary>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gathering-data" element={<InputDate />} />
        <Route path="/result" element={<Result />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
