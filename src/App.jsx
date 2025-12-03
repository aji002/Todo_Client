import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import API from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [loading, setLoading] = useState(true);

  // try auto-login using token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await API.get("/protected/profile");
        setUser(res.data.user);
      } catch (error) {
        console.log("Token invalid or expired");
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAuthSuccess = (data) => {
    setUser({ _id: data._id, name: data.name, email: data.email });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-100">
        <div className="animate-pulse text-xl font-semibold">
          Loading...
        </div>
      </div>
    );
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-slate-800/70 border border-slate-700 rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-center mb-6 text-sky-400">
          Todo App
        </h1>

        <div className="flex mb-6 bg-slate-900 rounded-xl p-1">
          <button
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
              showLogin ? "bg-sky-500 text-white" : "text-slate-300"
            }`}
            onClick={() => setShowLogin(true)}
          >
            Login
          </button>
          <button
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
              !showLogin ? "bg-sky-500 text-white" : "text-slate-300"
            }`}
            onClick={() => setShowLogin(false)}
          >
            Register
          </button>
        </div>

        {showLogin ? (
          <Login onAuthSuccess={handleAuthSuccess} />
        ) : (
          <Register onAuthSuccess={handleAuthSuccess} />
        )}
      </div>
    </div>
  );
}

export default App;
