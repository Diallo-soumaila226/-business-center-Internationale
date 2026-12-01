
import React from 'react';
import { ShoppingBag, Package, User, History, ArrowLeft, LogOut } from 'lucide-react';

export default function Client({ onBack, onLogout }) {
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">BUSINESS CENTER INTERNATIONAL</span>
          <h1>Espace Client</h1>
          <p>Bienvenue dans ton espace personnel.</p>
        </div>
        <button onClick={onLogout} className="dashboard-button">
          <LogOut size={17}/> Déconnexion
        </button>
      </header>

      <section className="dashboard-welcome">
        <ShoppingBag size={32}/>
        <div>
          <h2>Bienvenue chez BCI !</h2>
          <p>Retrouve tes achats et découvre les produits disponibles.</p>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-card">
          <Package size={25}/>
          <h3>Mes commandes</h3>
          <p>Consulte tes commandes et leur statut.</p>
        </article>

        <article className="dashboard-card">
          <History size={25}/>
          <h3>Historique des achats</h3>
          <p>Retrouve l'historique de tes achats.</p>
        </article>

        <article className="dashboard-card">
          <User size={25}/>
          <h3>Mon profil</h3>
          <p>Gère les informations de ton compte.</p>
        </article>
      </section>

      <button onClick={onBack} className="dashboard-back">
        <ArrowLeft size={17}/> Retour à l'accueil
      </button>

      <p className="dashboard-note">
        Tes informations et commandes seront reliées à Supabase lors de
        l'intégration de l'authentification.
      </p>
    </main>
  );
}
