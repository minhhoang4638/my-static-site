import { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    const searchName = username.trim();
    if (!searchName) {
      setMessage("Please enter a GitHub username.");
      setProfile(null);
      return;
    }

    setLoading(true);
    setMessage("");
    setProfile(null);

    try {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(searchName)}`
      );

      if (response.status === 404) {
        setMessage("User not found. Check the username and try again.");
        return;
      }

      if (response.status === 403 || response.status === 429) {
        setMessage("Rate limit reached. Please try again later.");
        return;
      }

      if (!response.ok) {
        setMessage("Something went wrong. Please try again.");
        return;
      }

      const data = await response.json();
      setProfile(data);
    } catch {
      setMessage("Could not connect to GitHub. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <h1>GitHub Profile Lookup</h1>
      <p className="subtitle">Find a public GitHub profile by username.</p>

      <form className="search-form" onSubmit={handleSearch}>
        <label htmlFor="username">GitHub username</label>
        <div className="search-row">
          <input
            id="username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="e.g. octocat"
          />
          <button type="submit" disabled={loading}>
            {loading ? "Searching…" : "Search"}
          </button>
        </div>
      </form>

      <section className="result" aria-live="polite" aria-busy={loading}>
        {loading && <p className="message">Loading profile…</p>}
        {!loading && message && <p className="message">{message}</p>}

        {!loading && profile && (
          <article className="profile-card">
            <img className="avatar" src={profile.avatar_url} alt={`${profile.login}'s avatar`} />

            <div className="profile-info">
              <h2>{profile.name || profile.login}</h2>
              <p className="login">@{profile.login}</p>

              {profile.bio && <p className="bio">{profile.bio}</p>}

              <div className="stats">
                <p><strong>{profile.followers}</strong> followers</p>
                <p><strong>{profile.public_repos}</strong> public repositories</p>
              </div>

              <a href={profile.html_url} target="_blank" rel="noreferrer">
                View GitHub profile ↗
              </a>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default App;