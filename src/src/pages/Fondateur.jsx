
import React from 'react';
import {
  ShieldCheck, Users, Store, Package,
  Wallet, History, Settings, LogOut, ArrowLeft
} from 'lucide-react';

export default function Fondateur({ onBack, onLogout }) {
  const sections = [
    {
      icon: Users,
      title: 'Gestion des utilisateurs',
      description: 'Consulter les comptes clients et vendeurs.'
    },
    {
      icon: Store,
      title: 'Validation des vendeurs',
      description: 'Approuver ou refuser les demandes des vendeurs.'
    },
    {
      icon: Package,
      title: 'Gestion des produits',
      description: 'Examiner les produits soumis à validation.'
    },
    {
      icon: Wallet,
      title: 'Portefeuille Fondateur',
      description: 'Superviser les commissions de Business Center International.'
    },
    {
      icon: History,
      title: 'Transactions et retraits',
      description: 'Contrôler les opérations et les demandes de retrait.'
    },
    {
      icon: Settings,
      title: 'Paramètres',
      description: 'Gérer les paramètres de la marketplace.'
    }
  ];

  return (
    <main className="dashboard founder-dashboard">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">
            <ShieldCheck size={14}/> ESPACE PRIVÉ BCI
          </span>
          <h1>Tableau de bord Fondateur</h1>
          <p>Administration de Business Center International.</p>
        </div>

        <button onClick={onLogout} className="dashboard-button">
          <LogOut size={17}/> Déconnexion
        </button>
      </header>

      <section className="dashboard-welcome">
        <ShieldCheck size={34}/>
        <div>
          <h2>Bienvenue dans l'espace Fondateur</h2>
          <p>Supervise la marketplace et ses activités.</p>
        </div>
      </section>

      <section className="dashboard-grid">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <article className="dashboard-card" key={section.title}>
              <Icon size={26}/>
              <h3>{section.title}</h3>
              <p>{section.description}</p>
            </article>
          );
        })}
      </section>

      <button onClick={onBack} className="dashboard-back">
        <ArrowLeft size={17}/> Retour
      </button>

      <p className="dashboard-note">
        Accès réservé au compte Fondateur autorisé.
        Les données et les opérations seront reliées au backend sécurisé.
      </p>
    </main>
  );
}
