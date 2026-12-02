
import React, { useState } from 'react';
import {
  UserPlus, Mail, Lock, User, Eye, EyeOff,
  ArrowLeft, Store, ShoppingBag
} from 'lucide-react';

export default function Inscription({ onRegister, onLogin, onBack }) {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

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
      setMessage('Le service d’inscription n’est pas encore connecté.');
      return;
    }

    try {
      setLoading(true);
      await onRegister({ nom, email: email.trim(), password, role });
    } catch (error) {
      setMessage(error?.message || 'Une erreur est survenue. Réessaie.');
    } finally {
      setLoading(false);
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
              autoComplete="name"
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
              autoComplete="email"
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
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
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
              autoComplete="new-password"
              required
            />
          </div>

          <label>Choisis ton espace</label>
          <select
            className="auth-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="customer">Client — acheter des produits</option>
            <option value="seller">Vendeur — vendre mes produits</option>
          </select>

          {role === 'seller' && (
            <p className="auth-hint">
              <Store size={16} />
              Crée ton compte vendeur et prépare ta boutique.
              Tu pourras ajouter tes produits et les publier après
              les contrôles automatiques de la plateforme.
            </p>
          )}

          {role === 'customer' && (
            <p className="auth-hint">
              <ShoppingBag size={16} />
              Crée ton compte pour découvrir les produits et suivre tes achats.
            </p>
          )}

          {message && (
            <p className="auth-message" role="alert">{message}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            <UserPlus size={18} />
            {loading ? 'Création du compte...' : 'Créer mon compte'}
          </button>
        </form>

        <p className="auth-switch">
          Tu as déjà un compte ?{' '}
          <button type="button" onClick={onLogin}>
            Se connecter
          </button>
        </p>
      </section>
    </main>
  );
}
