import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/login";
import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skill";
import Matches from "./pages/Matches";
import Exchanges from "./pages/Exchange";
import SentExchanges from "./pages/Sentexchanges";
import AcceptedExchanges from "./pages/Acceptedexchange";
import Resources from "./pages/Resources";
import AISummarizer from "./pages/AIsummarize";

import SiteLayout from "./components/SiteLayout";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route element={<SiteLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/sentexchanges" element={<SentExchanges />} />
          <Route path="/exchanges" element={<Exchanges />} />
          <Route path="/accepted-exchanges" element={<AcceptedExchanges />} />
          <Route
            path="/acceptedexchanges"
            element={<Navigate to="/accepted-exchanges" replace />}
          />
          <Route
            path="/accptedexchanges"
            element={<Navigate to="/accepted-exchanges" replace />}
          />
          <Route path="/resources" element={<Resources />} />
          <Route
            path="/add-resource"
            element={<Navigate to="/resources" replace />}
          />
          <Route path="/ai-summarizer" element={<AISummarizer />} />
        </Route>
        <Route path="*" element={<Navigate to="/signup" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
