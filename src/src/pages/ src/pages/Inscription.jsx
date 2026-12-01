
import React, { useState } from "react";
import { User, Store, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import "./Inscription.css";

export default function Inscription() {
  const [type, setType] = useState("client");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [conditions, setConditions] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (!nom.trim() || !email.trim() || !password) {
      setMessage("Veuillez remplir tous les champs.");
      return;
    }

    if (password.length < 8) {
      setMessage("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (password !== confirmation) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    if (!conditions) {
      setMessage("Veuillez accepter les conditions d'utilisation.");
      return;
    }

    setMessage(
      "Formulaire valide. La connexion à Supabase sera activée à la prochaine étape."
    );
  }

  return (
    <main className="inscription-page">
      <section className="inscription-card">
        <div className="inscription-brand">
          <span>BCI</span>
          <h1>Business Center International</h1>
          <p>Rejoignez notre marketplace internationale.</p>
        </div>

        <h2>Créer votre compte</h2>

        <div className="account-types">
          <button
            type="button"
            className={type === "client" ? "active" : ""}
            onClick={() => setType("client")}
          >
            <User size={19} />
            Client
          </button>

          <button
            type="button"
            className={type === "vendeur" ? "active" : ""}
            onClick={() => setType("vendeur")}
          >
            <Store size={19} />
            Vendeur
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Nom complet</label>
          <input
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Votre nom complet"
            autoComplete="name"
          />

          <label>Adresse e-mail</label>
          <div className="input-icon">
            <Mail size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              autoComplete="email"
            />
          </div>

          <label>Mot de passe</label>
          <div className="input-icon">
            <Lock size={18} />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 caractères"
              autoComplete="new-password"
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
          <input
            type="password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            placeholder="Confirmez votre mot de passe"
            autoComplete="new-password"
          />

          {type === "vendeur" && (
            <div className="seller-notice">
              Votre compte vendeur sera soumis à validation
              par l'administration avant la publication de vos produits.
            </div>
          )}

          <label className="terms">
            <input
              type="checkbox"
              checked={conditions}
              onChange={(e) => setConditions(e.target.checked)}
            />
            J'accepte les conditions d'utilisation.
          </label>

          {message && <p className="form-message">{message}</p>}

          <button type="submit" className="submit-register">
            Créer mon compte <ArrowRight size={18} />
          </button>
        </form>

        <p className="login-link">
          Vous avez déjà un compte ?
          <a href="/connexion"> Se connecter</a>
        </p>
      </section>
    </main>
  );
}
