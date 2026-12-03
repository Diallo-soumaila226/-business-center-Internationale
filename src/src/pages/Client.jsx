
import React from 'react';
import {
  ShoppingBag,
  Package,
  User,
  History,
  ArrowLeft,
  LogOut,
  Store,
  ShoppingCart,
  Headphones,
  ShieldCheck,
  ArrowRight,
  Sparkles
} from 'lucide-react';

const WHATSAPP_NUMBER = '22655016018';

export default function Client({
  onBack,
  onLogout,
  user,
  onNavigate,
  cartCount = 0
}) {
  const email = user?.email || 'E-mail non renseigné';

  const name =
    user?.user_metadata?.nom ||
    user?.user_metadata?.name ||
    email.split('@')[0] ||
    'Client BCI';

  const openWhatsApp = () => {
    const message =
      'Bonjour Business Center International, je suis client et j’ai besoin d’assistance.';

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  const cards = [
    {
      icon: Store,
      title: 'Boutique générale',
      description: 'Découvre les produits disponibles sur BCI.',
      action: () => onNavigate?.('boutique'),
      button: 'Visiter la boutique'
    },
    {
      icon: ShoppingCart,
      title: 'Mon panier',
      description: 'Retrouve les produits ajoutés à ton panier.',
      action: () => onNavigate?.('panier'),
      button: 'Voir mon panier',
      count: cartCount
    },
    {
      icon: Package,
      title: 'Mes commandes',
      description: 'Consulte tes commandes et leur statut.',
      action: () => onNavigate?.('achats'),
      button: 'Voir mes commandes'
    },
    {
      icon: History,
      title: 'Historique des achats',
      description: 'Retrouve tes achats précédents.',
      action: () => onNavigate?.('achats'),
      button: 'Voir historique'
    },
    {
      icon: User,
      title: 'Mon profil',
      description: 'Consulte les informations de ton compte.',
      action: () => onNavigate?.('profil'),
      button: 'Mon profil'
    }
  ];

  return (
    <main className="dashboard min-h-screen px-4 py-8 md:px-8">

      <div className="max-w-6xl mx-auto">

        <header className="dashboard-header flex flex-wrap justify-between items-center gap-5 mb-8">
          <div>
            <span className="dashboard-tag">
              BUSINESS CENTER INTERNATIONAL
            </span>

            <h1 className="text-3xl md:text-4xl font-black mt-3">
              Espace Client
            </h1>

            <p className="mt-2 opacity-70">
              Bienvenue dans ton espace personnel.
            </p>
          </div>

          <button
            onClick={onLogout}
            className="dashboard-button flex items-center gap-2"
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </header>

        <section className="dashboard-welcome rounded-2xl p-6 md:p-8 mb-8">
          <div className="flex flex-wrap items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400/15 flex items-center justify-center">
              <ShoppingBag size={32} />
            </div>

            <div className="flex-1">
              <p className="text-sm opacity-70">
                Bienvenue chez BCI !
              </p>

              <h2 className="text-2xl font-black mt-1">
                Bonjour, {name}
              </h2>

              <p className="mt-2 opacity-70 break-all">
                {email}
              </p>

              <div className="flex items-center gap-2 text-sm mt-3">
                <ShieldCheck size={17} />
                Compte connecté
              </div>
            </div>

            <Sparkles size={40} className="opacity-50" />
          </div>
        </section>

        <div className="flex justify-between items-center gap-3 mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-bold">
              Mon tableau de bord
            </h2>

            <p className="text-sm opacity-70 mt-1">
              Tous tes services au même endroit.
            </p>
          </div>

          <span className="rounded-full px-4 py-2 bg-yellow-400/10 text-yellow-500 text-sm font-bold">
            {cartCount} article(s)
          </span>
        </div>

        <section className="dashboard-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                key={card.title}
                className="dashboard-card rounded-2xl p-6 flex flex-col"
              >
                <div className="flex justify-between items-center mb-5">
                  <Icon size={28} />

                  {card.count > 0 && (
                    <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">
                      {card.count}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold mb-2">
                  {card.title}
                </h3>

                <p className="text-sm opacity-70 leading-6 flex-1">
                  {card.description}
                </p>

                <button
                  onClick={card.action}
                  className="mt-5 flex items-center gap-2 font-bold text-yellow-500"
                >
                  {card.button}
                  <ArrowRight size={17} />
                </button>
              </article>
            );
          })}

        </section>

        <section className="dashboard-card rounded-2xl p-6 mt-8">
          <div className="flex items-center gap-4 mb-4">
            <Headphones size={30} />
            <div>
              <h2 className="text-xl font-bold">
                Assistance BCI
              </h2>

              <p className="text-sm opacity-70">
                Notre équipe peut t'accompagner pour tes questions.
              </p>
            </div>
          </div>

          <button
            onClick={openWhatsApp}
            className="dashboard-button"
          >
            Contacter le support WhatsApp
          </button>
        </section>

        <div className="flex flex-wrap gap-4 mt-8">
          <button
            onClick={() => onNavigate?.('boutique')}
            className="dashboard-button flex items-center gap-2"
          >
            <Store size={17} />
            Continuer mes achats
          </button>

          <button
            onClick={onBack}
            className="dashboard-back flex items-center gap-2"
          >
            <ArrowLeft size={17} />
            Retour à l'accueil
          </button>
        </div>

        <p className="dashboard-note mt-8">
          Business Center International — Ton espace client.
          L'historique des achats et le profil détaillé seront connectés
          aux données Supabase dans les prochaines étapes.
        </p>

      </div>
    </main>
  );
}
