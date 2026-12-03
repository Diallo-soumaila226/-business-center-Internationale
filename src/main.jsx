
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Menu, X, ShoppingBag, User, Store, Crown, ShieldCheck,
  GraduationCap, BookOpen, KeyRound, Palette, MessageCircle,
  Sparkles, Search, Send, ArrowUpRight, ChevronRight,
  Globe2, Zap, Headphones, CreditCard
} from 'lucide-react';

import { supabase } from './lib/supabase.js';

import Client from './src/pages/Client.jsx';
import Vendeur from './src/pages/Vendeur.jsx';
import Connexion from './src/pages/Connexion.jsx';
import Inscription from './src/pages/Inscription.jsx';
import Fondateur from './src/pages/Fondateur.jsx';

import './style.css';

const CHARIOW = 'https://rjrbcbpv.mychariow.market/';
const WHATSAPP = '22655016018';
const API_URL = import.meta.env.VITE_API_URL;

const cardThemes = [
  ['Noir & Or', 'black', 2000],
  ['Bleu électrique', 'blue', 1500],
  ['Vert Émeraude', 'green', 1500],
  ['Argent Cristal', 'silver', 1000],
  ['Or Royal', 'gold', 2500],
  ['Bordeaux Luxe', 'burgundy', 2000],
  ['Violet Impérial', 'purple', 1800],
  ['Rose Champagne', 'rose', 1800],
  ['Bleu Océan', 'ocean', 1500],
  ['Cuivre Élégant', 'copper', 1800]
];

const cards = Array.from({ length: 50 }, (_, index) => {
  const theme = cardThemes[index % cardThemes.length];
  const edition = Math.floor(index / cardThemes.length) + 1;

  return {
    id: index + 1,
    name: edition === 1 ? theme[0] : `${theme[0]} ${edition}`,
    style: theme[1],
    price: theme[2] + (index >= 20 ? (index % 3) * 100 : 0)
  };
});

const catalogue = [
  {
    id: 'formations',
    title: 'Formations',
    description: 'Développe tes compétences avec des formations pratiques.',
    icon: GraduationCap
  },
  {
    id: 'ebooks',
    title: 'E-books',
    description: 'Découvre des guides et des ressources numériques.',
    icon: BookOpen
  },
  {
    id: 'licences',
    title: 'Licences digitales',
    description: 'Explore les ressources PLR, MRR et RR.',
    icon: KeyRound
  },
  {
    id: 'logos',
    title: 'Logos',
    description: 'Des identités visuelles pour les entrepreneurs.',
    icon: Crown
  },
  {
    id: 'designs',
    title: 'Designs',
    description: 'Des créations graphiques pour tes projets.',
    icon: Palette
  }
];

const formatPrice = value =>
  `${Number(value).toLocaleString('fr-FR')} FCFA`;

const whatsappLink = message =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

function VisaCard({ card }) {
  return (
    <div className={`visa-card ${card.style}`}>
      <div className="card-top">
        <strong>BUSINESS<br />CENTER</strong>
        <span>PREMIUM</span>
      </div>

      <div className="card-chip-row">
        <div className="chip">
          <i /><i /><i /><i /><i /><i />
        </div>
        <span>)))</span>
      </div>

      <div className="card-bottom">
        <span>✦ BCI</span>
        <strong>VISA</strong>
      </div>

      <span className="card-number">
        •••• •••• •••• {String(card.id).padStart(4, '0')}
      </span>
    </div>
  );
}

function App() {
  const [page, setPage] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [authError, setAuthError] = useState('');

  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Bonjour ! Bienvenue chez Business Center International. Comment puis-je t’aider ?'
    }
  ]);

  const activeCategory = catalogue.find(item => item.id === page);

  const filteredCards = useMemo(() => {
    return cards.filter(card =>
      card.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  function navigate(nextPage) {
    setPage(nextPage);
    setMobileMenu(false);
    setAuthError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function getAccountRole(user) {
    if (!user) return '';

    if (!API_URL) return 'customer';

    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;

    if (!token) return 'customer';

    const response = await fetch(`${API_URL}/api/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Impossible de vérifier ton rôle auprès du serveur.');
    }

    const result = await response.json();
    return result.role || 'customer';
  }

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        if (!data.session?.user) return;

        const role = await getAccountRole(data.session.user);
        if (!mounted) return;

        setCurrentRole(role);

        if (role === 'founder') setPage('fondateur');
        else if (role === 'seller') setPage('vendeur');
        else setPage('client');
      } catch (error) {
        if (mounted) setAuthError(error.message);
      }
    }

    restoreSession();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      // La session est restaurée au chargement.
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleLogin({ email, password }) {
    setAuthError('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      const role = await getAccountRole(data.user);
      setCurrentRole(role);

      if (role === 'founder') navigate('fondateur');
      else if (role === 'seller') navigate('vendeur');
      else navigate('client');
    } catch (error) {
      setAuthError(error.message || 'Connexion impossible.');
      throw error;
    }
  }

  async function handleRegister({ nom, email, password, role }) {
    setAuthError('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: nom,
            requested_role: role
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        setCurrentRole(role);
        navigate(role === 'seller' ? 'vendeur' : 'client');
      } else {
        window.alert(
          'Inscription enregistrée. Vérifie ton adresse e-mail si une confirmation est demandée, puis connecte-toi.'
        );
        navigate('connexion');
      }
    } catch (error) {
      setAuthError(error.message || 'Inscription impossible.');
      throw error;
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setAuthError(error.message);
      return;
    }

    setCurrentRole('');
    navigate('home');
  }

  function sendMessage(event) {
    event.preventDefault();

    const text = draft.trim();
    if (!text) return;

    const question = text.toLowerCase();
    let answer =
      'Merci pour ton message. Pour une réponse personnalisée, contacte notre équipe sur WhatsApp.';

    if (question.includes('bonjour') || question.includes('salut')) {
      answer = 'Bonjour et bienvenue chez Business Center International !';
    } else if (question.includes('visa') || question.includes('carte')) {
      answer =
        'Nous proposons des maquettes graphiques de cartes entre 1 000 et 2 500 FCFA selon le modèle. Ce ne sont pas des cartes bancaires émises ou activées.';
    } else if (question.includes('formation')) {
      answer = 'Tu peux découvrir nos formations dans notre boutique officielle.';
    } else if (question.includes('ebook') || question.includes('e-book')) {
      answer = 'Nos e-books sont disponibles dans notre boutique officielle.';
    } else if (
      question.includes('licence') ||
      question.includes('plr') ||
      question.includes('mrr')
    ) {
      answer = 'Nous proposons des ressources et licences numériques. Consulte notre boutique pour découvrir les offres.';
    } else if (question.includes('logo')) {
      answer = 'Pour une commande de logo, contacte notre équipe sur WhatsApp.';
    } else if (question.includes('design')) {
      answer = 'Pour une création graphique, contacte notre équipe sur WhatsApp.';
    } else if (question.includes('prix') || question.includes('tarif')) {
      answer = 'Les maquettes de cartes sont proposées entre 1 000 et 2 500 FCFA. Les logos et designs sont prévus entre 1 000 et 2 000 FCFA.';
    }

    setMessages(previous => [
      ...previous,
      { from: 'user', text },
      { from: 'bot', text: answer }
    ]);

    setDraft('');
  }

  function buyCard(card) {
    window.open(
      whatsappLink(
        `Bonjour Business Center International. Je souhaite commander la maquette ${card.name} au prix de ${formatPrice(card.price)}.`
      ),
      '_blank',
      'noopener,noreferrer'
    );
  }

  // ESPACE CLIENT
  if (page === 'client') {
    return (
      <Client
        onBack={() => navigate('home')}
        onLogout={handleLogout}
      />
    );
  }

  // ESPACE VENDEUR
  if (page === 'vendeur') {
    return (
      <Vendeur
        onBack={() => navigate('home')}
        onLogout={handleLogout}
      />
    );
  }

  // CONNEXION
  if (page === 'connexion') {
    return (
      <>
        {authError && <p className="auth-error">{authError}</p>}
        <Connexion
          onBack={() => navigate('home')}
          onLogin={handleLogin}
          onRegister={() => navigate('inscription')}
        />
      </>
    );
  }

  // INSCRIPTION
  if (page === 'inscription') {
    return (
      <>
        {authError && <p className="auth-error">{authError}</p>}
        <Inscription
          onBack={() => navigate('home')}
          onLogin={() => navigate('connexion')}
          onRegister={handleRegister}
        />
      </>
    );
  }

  // ESPACE FONDATEUR
  if (page === 'fondateur') {
    if (currentRole !== 'founder') {
      return (
        <main className="dashboard">
          <section className="dashboard-card">
            <ShieldCheck size={38} />
            <h1>Accès réservé</h1>
            <p>
              Cette partie est réservée au compte Fondateur autorisé.
            </p>
            <button
              className="dashboard-back"
              onClick={() => navigate('connexion')}
            >
              Se connecter
            </button>
          </section>
        </main>
      );
    }

    return (
      <Fondateur
        onBack={() => navigate('home')}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      {/* NAVIGATION */}
      <header className="nav">
        <a
          className="brand"
          href="#home"
          onClick={event => {
            event.preventDefault();
            navigate('home');
          }}
        >
          <span className="brand-icon">
            <Crown size={24} />
          </span>
          <span>
            BUSINESS CENTER
            <small>INTERNATIONAL MARKETPLACE</small>
          </span>
        </a>

        <nav className={mobileMenu ? 'open' : ''}>
          <button onClick={() => navigate('home')}>Accueil</button>
          <button onClick={() => navigate('cards')}>Cartes Visa</button>

          {catalogue.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
            >
              {item.title}
            </button>
          ))}

          <button onClick={() => navigate('client')}>
            <ShoppingBag size={15} /> Client
          </button>

          <button onClick={() => navigate('vendeur')}>
            <Store size={15} /> Vendeur
          </button>

          <button onClick={() => navigate('connexion')}>
            <User size={15} /> Connexion
          </button>
        </nav>

        <button
          className="menu-btn"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Ouvrir le menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      {/* ACCUEIL */}
      {page === 'home' && (
        <main>
          <section className="hero" id="home">
            <div className="hero-content">
              <span className="eyebrow">
                <Sparkles size={15} /> LE MARCHÉ NUMÉRIQUE INTERNATIONAL
              </span>

              <h1>
                Donne une nouvelle dimension à
                <span> tes ambitions.</span>
              </h1>

              <p>
                Découvre des produits numériques, formations, licences,
                créations graphiques et solutions pour entrepreneurs.
              </p>

              <div className="hero-actions">
                <button onClick={() => navigate('formations')}>
                  Explorer le catalogue <ArrowUpRight size={18} />
                </button>
                <button onClick={() => navigate('cards')}>
                  Découvrir les cartes
                </button>
              </div>

              <div className="hero-note">
                <Globe2 size={16} />
                Une plateforme ouverte aux entrepreneurs du monde entier.
              </div>
            </div>
          </section>

          <section className="section" id="catalog">
            <div className="section-heading">
              <span className="eyebrow">NOS UNIVERS</span>
              <h2>Explore notre catalogue</h2>
              <p>
                Des ressources pour apprendre, créer et développer ton activité.
              </p>
            </div>

            <div className="category-grid">
              {catalogue.map(item => {
                const Icon = item.icon;

                return (
                  <article className="category-card" key={item.id}>
                    <span className="category-number">
                      {item.id.toUpperCase()}
                    </span>
                    <Icon size={32} />
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <button onClick={() => navigate(item.id)}>
                      Découvrir <ChevronRight size={17} />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="section services-section">
            <div className="section-heading">
              <span className="eyebrow">NOS ENGAGEMENTS</span>
              <h2>Une expérience pensée pour avancer</h2>
            </div>

            <div className="services-grid">
              <article className="service-card">
                <ShieldCheck size={30} />
                <h3>Expérience transparente</h3>
                <p>Des informations claires sur nos produits et services.</p>
              </article>

              <article className="service-card">
                <Zap size={30} />
                <h3>Accès simplifié</h3>
                <p>Retrouve les offres disponibles depuis notre boutique.</p>
              </article>

              <article className="service-card">
                <Headphones size={30} />
                <h3>Assistance client</h3>
                <p>Une équipe joignable pour répondre à tes questions.</p>
              </article>
            </div>
          </section>
        </main>
      )}

      {/* CARTES VISA */}
      {page === 'cards' && (
        <main className="section">
          <div className="section-heading">
            <span className="eyebrow">COLLECTION GRAPHIQUE</span>
            <h1>50 maquettes de cartes</h1>
            <p>
              Choisis ton modèle. Prix selon le modèle :
              1 000 à 2 500 FCFA.
            </p>
          </div>

          <div className="catalog-search">
            <Search size={18} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Rechercher une maquette..."
            />
          </div>

          <div className="visa-grid">
            {filteredCards.map(card => (
              <article className="visa-product" key={card.id}>
                <VisaCard card={card} />
                <h3>{card.name}</h3>
                <strong>{formatPrice(card.price)}</strong>
                <button onClick={() => buyCard(card)}>
                  Commander sur WhatsApp <ArrowUpRight size={16} />
                </button>
              </article>
            ))}
          </div>

          <p className="disclaimer">
            Ces produits sont des maquettes graphiques uniquement.
            Ils ne constituent pas des cartes bancaires émises ou activées.
          </p>
        </main>
      )}

      {/* PAGES DES CATÉGORIES */}
      {activeCategory && (
        <main className="section category-page">
          <span className="eyebrow">CATALOGUE BCI</span>
          <h1>{activeCategory.title}</h1>
          <p>{activeCategory.description}</p>

          <div className="category-intro">
            {React.createElement(activeCategory.icon, { size: 42 })}
            <h2>Découvre nos offres disponibles</h2>
            <p>
              Consulte notre boutique officielle pour voir les produits,
              les détails et les conditions de commande.
            </p>

            <a href={CHARIOW} target="_blank" rel="noreferrer">
              Ouvrir la boutique <ArrowUpRight size={17} />
            </a>
          </div>

          <button
            className="dashboard-back"
            onClick={() => navigate('home')}
          >
            Retour à l'accueil
          </button>
        </main>
      )}

      {/* CONTACT */}
      <section className="section final-cta">
        <span className="eyebrow">BESOIN D'ASSISTANCE ?</span>
        <h2>Nous sommes disponibles pour t'aider.</h2>
        <p>Contacte l'équipe Business Center International.</p>

        <a href={whatsappLink('Bonjour Business Center International, je souhaite obtenir des informations.')}>
          <MessageCircle size={18} /> Contacter notre équipe
        </a>

        <a href={CHARIOW} target="_blank" rel="noreferrer">
          <ShoppingBag size={18} /> Boutique officielle
        </a>
      </section>

      {/* PIED DE PAGE */}
      <footer className="footer">
        <div className="footer-brand">
          <Crown size={23} />
          <strong>BUSINESS CENTER INTERNATIONAL</strong>
        </div>

        <p>Une plateforme pour apprendre, créer et entreprendre.</p>

        <div className="footer-links">
          <button onClick={() => navigate('home')}>Accueil</button>
          <button onClick={() => navigate('cards')}>Cartes</button>
          <button onClick={() => navigate('connexion')}>Connexion</button>
          <a href={CHARIOW} target="_blank" rel="noreferrer">
            Boutique
          </a>
        </div>

        <small>
          © {new Date().getFullYear()} Business Center International.
          Tous droits réservés.
        </small>
      </footer>

      {/* BOUTON WHATSAPP */}
      <a
        className="whatsapp-float"
        href={whatsappLink('Bonjour, je souhaite contacter Business Center International.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Contacter BCI sur WhatsApp"
      >
        <MessageCircle size={25} />
      </a>

      {/* ASSISTANT YALA AI */}
      <button
        className="chat-float"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Ouvrir YALA AI"
      >
        {chatOpen ? <X /> : <Sparkles />}
        <span>YALA AI</span>
      </button>

      {chatOpen && (
        <aside className="chat-panel">
          <header>
            <div>
              <Sparkles size={19} />
              <strong>YALA AI</strong>
              <small>Assistant Business Center</small>
            </div>

            <button
              onClick={() => setChatOpen(false)}
              aria-label="Fermer"
            >
              <X size={19} />
            </button>
          </header>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${message.from}`}
              >
                {message.text}
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage}>
            <input
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder="Écris ton message..."
            />
            <button type="submit" aria-label="Envoyer">
              <Send size={18} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
