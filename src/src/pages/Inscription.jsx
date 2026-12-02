
import React, { useState } from 'react';
import { UserPlus, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Inscription({ onRegister, onLogin, onBack }) {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setMessage('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Les deux mots de passe ne correspondent pas.');
      return;
    }

    if (typeof onRegister !== 'function') {
      setMessage('Le service d’inscription sera connecté à la base de données à la prochaine étape.');
      return;
    }

    try {
      await onRegister({ nom, email, password, role });
    } catch (error) {
      setMessage(error?.message || 'Une erreur est survenue. Réessaie.');
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <button type="button" className="auth-back" onClick={onBack}>
          <ArrowLeft size={17} /> Retour
        </button>

        <div className="auth-logo">BCI</div>
        <p className="auth-eyebrow">BUSINESS CENTER INTERNATIONAL</p>
        <h1>Créer un compte</h1>
        <p className="auth-description">
          Rejoins notre marketplace internationale.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Nom complet</label>
          <div className="auth-input">
            <User size={18} />
            <input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ton nom complet"
              required
            />
          </div>

          <label>Adresse e-mail</label>
          <div className="auth-input">
            <Mail size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              required
            />
          </div>

          <label>Mot de passe</label>
          <div className="auth-input">
            <Lock size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Au moins 8 caractères"
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Afficher ou masquer le mot de passe"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <label>Confirmer le mot de passe</label>
          <div className="auth-input">
            <Lock size={18} />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirme ton mot de passe"
              required
            />
          </div>

          <label>Type de compte</label>
          <select
            className="auth-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="customer">Client — acheter des produits</option>
            <option value="seller">Vendeur — proposer des produits</option>
          </select>

          <p className="auth-hint">
            Les comptes vendeurs devront être validés par l’administration.
          </p>

          {message && <p className="auth-message" role="alert">{message}</p>}

          <button type="submit" className="auth-submit">
            <UserPlus size={18} /> Créer mon compte
          </button>
        </form>

        <p className="auth-switch">
          Tu as déjà un compte ?{' '}
          <button type="button" onClick={onLogin}>Se connecter</button>
        </p>
      </section>
    </main>
  );
}
