
import React from 'react';
import {
  Store, PackagePlus, Boxes, Wallet,
  History, User, LogOut, ArrowLeft, ShieldCheck
} from 'lucide-react';

export default function Vendeur({ onBack, onLogout }) {
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">BUSINESS CENTER INTERNATIONAL</span>
          <h1>Espace Vendeur</h1>
          <p>Gère ton activité commerciale sur BCI.</p>
        </div>
        <button onClick={onLogout} className="dashboard-button">
          <LogOut size={17}/> Déconnexion
        </button>
      </header>

      <section className="dashboard-welcome">
        <Store size={32}/>
        <div>
          <h2>Bienvenue dans ton espace vendeur !</h2>
          <p>Prépare et développe ta boutique sur notre marketplace.</p>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-card">
          <PackagePlus size={25}/>
          <h3>Ajouter un produit</h3>
          <p>Prépare tes produits pour les soumettre à validation.</p>
        </article>

        <article className="dashboard-card">
          <Boxes size={25}/>
          <h3>Mes produits</h3>
          <p>Consulte les produits de ta boutique.</p>
        </article>

        <article className="dashboard-card">
          <Wallet size={25}/>
          <h3>Mon portefeuille</h3>
          <p>Consulte ton solde et tes revenus.</p>
        </article>

        <article className="dashboard-card">
          <History size={25}/>
          <h3>Historique</h3>
          <p>Retrouve tes ventes et tes demandes de retrait.</p>
        </article>

        <article className="dashboard-card">
          <ShieldCheck size={25}/>
          <h3>Validation du compte</h3>
          <p>Le fondateur doit approuver ton compte vendeur.</p>
        </article>

        <article className="dashboard-card">
          <User size={25}/>
          <h3>Mon profil</h3>
          <p>Gère les informations de ton activité.</p>
        </article>
      </section>

      <button onClick={onBack} className="dashboard-back">
        <ArrowLeft size={17}/> Retour à l'accueil
      </button>

      <p className="dashboard-note">
        Les ventes, soldes et retraits seront activés après
        l'intégration du backend sécurisé et de Supabase.
      </p>
    </main>
  );
}
