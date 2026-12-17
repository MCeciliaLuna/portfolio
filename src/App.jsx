import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "antd";
import ErrorBoundary from "./components/ErrorBoundary";
import React, { Suspense, lazy } from 'react';
import PortfolioPage from "./pages/PortfolioPage";

const MePage = lazy(() => import("./pages/MePage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const antTheme = {
  token: {
    // antd deriva su paleta de un hex real: no acepta var(--ink). Mantener igual a --ink.
    colorPrimary: "#64113f",
    borderRadius: 10,
  },
};

function App() {
  return (
    <ErrorBoundary>
      <ConfigProvider theme={antTheme}>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>

          <div className="App">
            <Suspense fallback={<div style={{height: '100vh', backgroundColor: 'var(--can)'}} />}>
              <Routes>
                <Route path="/" element={<PortfolioPage />} />
                <Route path="/me" element={<MePage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </div>
        </Router>
      </ConfigProvider>
    </ErrorBoundary>
  );
}

export default App;
