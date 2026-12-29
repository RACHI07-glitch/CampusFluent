
import { useEffect, useState } from "react";
import { AudioLines, LoaderCircle } from "lucide-react";
import { apiRequest } from "./services/api";
import "./styles/base.css";
import "./features/auth/auth.css";
import "./features/profile/onboarding.css";
import "./features/practice/practice.css";
import "./features/profile/profile.css";
import "./features/practice/history.css";
import "./features/conversations/conversations.css";

import AuthScreen from "./features/auth/AuthScreen";
import { ProfileSetup } from "./features/profile/ProfileComponents";
import Dashboard from "./features/dashboard/Dashboard";

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileComplete, setProfileComplete] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  async function loadStudentProfile() {
    const data = await apiRequest("/api/profile");

    setProfile(data.profile || null);
    setProfileComplete(Boolean(data.isComplete));
  }

  async function handleAuthenticated(authenticatedUser) {
    setUser(authenticatedUser);

    try {
      await loadStudentProfile();
    } catch (error) {
      console.error("Profile loading failed:", error);
      setProfile(null);
      setProfileComplete(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const data = await apiRequest("/api/auth/me");

        if (!data.user) {
          throw new Error("Session not found.");
        }

        const profileData = await apiRequest("/api/profile");

        if (active) {
          setUser(data.user);
          setProfile(profileData.profile || null);
          setProfileComplete(Boolean(profileData.isComplete));
        }
      } catch {
        if (active) {
          setUser(null);
          setProfile(null);
          setProfileComplete(false);
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  if (checkingSession) {
    return (
      <div className="app-loading">
        <div className="loading-brand">
          <div className="brand-mark">
            <AudioLines size={24} />
          </div>
          <span>
            fluent<span className="brand-light">campus</span>
          </span>
        </div>
        <LoaderCircle size={25} className="spin loading-spinner" />
        <p>Preparing your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} apiRequest={apiRequest} />;
  }

  if (!profileComplete) {
    return (
      <ProfileSetup
        user={user}
        initialProfile={profile}
        apiRequest={apiRequest}
        onComplete={(result) => {
          setUser(result.user);
          setProfile(result.profile);
          setProfileComplete(Boolean(result.isComplete));
        }}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => {
        setUser(null);
        setProfile(null);
        setProfileComplete(false);
      }}
    />
  );
}
export default App;


