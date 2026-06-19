import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import "@/App.css";
import Home from "@/pages/Home";
import Story from "@/pages/Story";
import Guest from "@/pages/Guest";
import Generate from "@/pages/Generate";
import Result from "@/pages/Result";
import DecisionsIndex from "@/pages/DecisionsIndex";
import DecisionNew from "@/pages/DecisionNew";
import DecisionDetailPage from "@/pages/DecisionDetailPage";
import Patterns from "@/pages/Patterns";
import AuthCallback from "@/pages/AuthCallback";
import Grain from "@/components/Grain";
import DailyCheckIn from "@/components/DailyCheckIn";
import WelcomeBack from "@/components/WelcomeBack";
import { AuthProvider } from "@/lib/auth";

function AppRouter() {
  const location = useLocation();
  // Synchronous check for the OAuth callback fragment — must happen BEFORE the
  // normal route tree so the AuthProvider's /auth/me check is skipped correctly.
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <>
      <WelcomeBack />
      <DailyCheckIn />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/story" element={<Story />} />
        <Route path="/story/:chapter" element={<Story />} />
        <Route path="/guest" element={<Guest />} />
        <Route path="/generate" element={<Generate />} />
        <Route path="/compass/:id" element={<Result />} />
        <Route path="/decisions" element={<DecisionsIndex />} />
        <Route path="/decisions/new" element={<DecisionNew />} />
        <Route path="/decisions/:id" element={<DecisionDetailPage />} />
        <Route path="/patterns" element={<Patterns />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <div className="App font-sans">
      <Grain />
      <BrowserRouter>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
