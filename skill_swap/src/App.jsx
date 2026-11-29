import { createContext, useContext, useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./config/firebase";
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

const AuthContext = createContext({ user: null, loading: true });

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

function AuthLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}
    >
      Checking your sign-in...
    </main>
  );
}

function RequireAuth({ children }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <AuthLoading />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

function GuestOnlyRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  const userAtEntry = useRef(undefined);

  // Allow a login or signup flow to finish if it signs the user in after
  // this guest route has already loaded.
  if (!loading && userAtEntry.current === undefined) {
    userAtEntry.current = user;
  }

  if (loading) return <AuthLoading />;
  if (userAtEntry.current) return <Navigate to="/dashboard" replace />;

  return children;
}

function AuthRedirect() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <AuthLoading />;

  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<AuthRedirect />} />
          <Route
            path="/signup"
            element={
              <GuestOnlyRoute>
                <Signup />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <Login />
              </GuestOnlyRoute>
            }
          />
          <Route
            element={
              <RequireAuth>
                <SiteLayout />
              </RequireAuth>
            }
          >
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
          <Route path="*" element={<AuthRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
