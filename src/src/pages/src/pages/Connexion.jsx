
import React, { useState } from 'react';
import {
  Mail,
  Lock,
  LogIn,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';

export default function Connexion({ onBack, onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError('Veuillez renseigner votre e-mail et votre mot de passe.');
      return;
    }

    setError('');

    if (onLogin) {
      onLogin({
        email: email.trim(),
        password
      });
    } else {
      setError('La connexion Supabase sera activée prochainement.');
    }
  }

  return (
    <main className="dashboard auth-page">
      <section className="auth-card">
        <div className="auth-icon">
          <ShieldCheck size={32} />
        </div>

        <span className="dashboard-tag">
          BUSINESS CENTER INTERNATIONAL
        </span>

        <h1>Connexion</h1>
        <p>Connecte-toi à ton espace personnel BCI.</p>

        <form onSubmit={handleSubmit}>
          <label>Adresse e-mail</label>

          <div className="auth-input">
            <Mail size={18} />
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="exemple@email.com"
              autoComplete="email"
              required
            />
          </div>

          <label>Mot de passe</label>

          <div className="auth-input">
            <Lock size={18} />
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Ton mot de passe"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            type="submit"
            className="btn primary auth-submit"
          >
            <LogIn size={18} />
            Se connecter
          </button>
        </form>

        <p className="auth-register">
          Tu n'as pas encore de compte ?
        </p>

        <button
          type="button"
          className="auth-register-button"
          onClick={onRegister}
        >
          Créer un compte
        </button>

        <button
          type="button"
          className="dashboard-back"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Retour à l'accueil
        </button>
      </section>
    </main>
  );
}
