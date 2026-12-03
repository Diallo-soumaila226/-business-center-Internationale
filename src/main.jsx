
import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import {
  Menu, X, ShoppingBag, User, Store, Crown, ShieldCheck,
  GraduationCap, BookOpen, KeyRound, Palette, MessageCircle,
  Sparkles, Search, Send, ArrowUpRight, ChevronRight,
  Globe2, Zap, Headphones, CreditCard, ShoppingCart,
  LogOut, Home, RefreshCw, LayoutDashboard
} from 'lucide-react';

import { supabase } from './lib/supabase.js';

import Client from './src/pages/Client.jsx';
import Vendeur from './src/pages/Vendeur.jsx';
import Connexion from './src/pages/Connexion.jsx';
import Inscription from './src/pages/Inscription.jsx';
import Fondateur from './src/pages/Fondateur.jsx';
import AdminVerifications from './src/pages/AdminVerifications.jsx';
import Boutique from './src/pages/Boutique.jsx';
import Panier from './src/pages/Panier.jsx';
import Produit from './src/pages/Produit.jsx';

import './style.css';

const CHARIOW = 'https://rjrbcbpv.mychariow.market/';
const WHATSAPP = '22655016018';
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const categories = [
  {
    id: 'formations',
    name: 'Formations',
    description: 'Développez vos compétences.',
    icon: GraduationCap
  },
  {
    id: 'ebooks',
    name: 'E-books et PDF',
    description: 'Des ressources numériques utiles.',
    icon: BookOpen
  },
  {
    id: 'licences',
    name: 'Licences PLR / MRR / RR',
    description: 'Des contenus numériques.',
    icon: KeyRound
  },
  {
    id: 'logos',
    name: 'Logos',
    description: 'Des identités visuelles professionnelles.',
    icon: Palette
  },
  {
    id: 'designs',
    name: 'Designs',
    description: 'Des créations graphiques.',
    icon: Sparkles
  }
];

const cardThemes = [
  { name: 'Noir & Or', color: '#171717', accent: '#e5b94f' },
  { name: 'Bleu électrique', color: '#071c50', accent: '#36a8ff' },
  { name: 'Vert Émeraude', color: '#063d31', accent: '#48d6a0' },
  { name: 'Argent Cristal', color: '#4d5662', accent: '#e7edf5' },
  { name: 'Or Royal', color: '#654414', accent: '#ffd36a' },
  { name: 'Bordeaux Luxe', color: '#541b2c', accent: '#f1a5b7' },
  { name: 'Violet Impérial', color: '#321a59', accent: '#c8a2ff' },
  { name: 'Rose Champagne', color: '#704b58', accent: '#ffd3d8' },
  { name: 'Bleu Océan', color: '#063b5c', accent: '#7ddcff' },
  { name: 'Cuivre Élégant', color: '#593522', accent: '#e6a477' }
];

const visaCards = Array.from({ length: 50 }, (_, index) => {
  const theme = cardThemes[index % cardThemes.length];

  return {
    id: index + 1,
    name: `Maquette Visa ${String(index + 1).padStart(2, '0')}`,
    theme: theme.name,
    color: theme.color,
    accent: theme.accent,
    price: index % 3 === 0 ? 2500 : index % 2 === 0 ? 1500 : 1000
  };
});

function VisaCard({ card, onOrder }) {
  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${card.color}, #101522)`,
        border: `1px solid ${card.accent}66`,
        borderRadius: 18,
        padding: 18,
        color: 'white',
        minHeight: 175,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 8px 25px #0003'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <strong style={{ color: card.accent }}>BCI DESIGN</strong>
        <CreditCard color={card.accent} />
      </div>

      <div>
        <div style={{ letterSpacing: 3 }}>•••• •••• •••• 0000</div>
        <div style={{ marginTop: 10, fontSize: 12, color: '#ddd' }}>
          {card.name}
        </div>
        <strong style={{ color: card.accent }}>{card.theme}</strong>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <strong>{card.price.toLocaleString('fr-FR')} FCFA</strong>
        <button className="bci-button" onClick={() => onOrder(card)}>
          Commander
        </button>
      </div>
    </div>
  );
}

function App() {
  const [page, setPage] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [currentRole, setCurrentRole] = useState('customer');
  const [loadingSession, setLoadingSession] = useState(true);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [category, setCategory] = useState(null);
  const [search, setSearch] = useState('');

  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'yala',
      text: 'Bonjour ! Je suis YALA AI, votre assistant Business Center International. Comment puis-je vous aider ?'
    }
  ]);

  const isFounder = currentRole === 'founder';
  const isAdmin = ['admin', 'administrator'].includes(currentRole);
  const hasAdminAccess = isFounder || isAdmin;

  const navigate = useCallback((destination) => {
    setPage(destination);
    setMobileMenu(false);

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Le rôle doit être confirmé par le serveur.
  const getAccountRole = useCallback(async (session) => {
    if (!session?.access_token || !API_URL) {
      return 'customer';
    }

    try {
      const response = await fetch(`${API_URL}/api/me`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return 'customer';
      }

      const data = await response.json();
      const role = data.role || data.user?.role || 'customer';

      const allowedRoles = [
        'customer',
        'seller',
        'admin',
        'administrator',
        'founder'
      ];

      return allowedRoles.includes(role) ? role : 'customer';
    } catch (error) {
      console.error('Erreur de récupération du rôle :', error);
      return 'customer';
    }
  }, []);

  const refreshAccount = useCallback(async (session) => {
    if (!session?.user) {
      setCurrentUser(null);
      setCurrentRole('customer');
      return;
    }

    setCurrentUser(session.user);

    const role = await getAccountRole(session);
    setCurrentRole(role);
  }, [getAccountRole]);

  // RESTAURATION DE SESSION
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (active) {
          await refreshAccount(data.session);
        }
      } catch (error) {
        console.error('Erreur de session :', error);
      } finally {
        if (active) {
          setLoadingSession(false);
        }
      }
    }

    restoreSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;

        if (!session) {
          setCurrentUser(null);
          setCurrentRole('customer');
        } else {
          setCurrentUser(session.user);

          Promise.resolve().then(() => {
            if (active) {
              refreshAccount(session);
            }
          });
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshAccount]);

  // CONNEXION
  async function handleLogin(credentials) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) throw error;

      await refreshAccount(data.session);
      navigate('home');
    } catch (error) {
      alert(error.message || 'Connexion impossible.');
    }
  }

  // INSCRIPTION
  async function handleRegister(values) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          data: {
            nom: values.nom,
            requested_role: values.role === 'seller' ? 'seller' : 'customer'
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        await refreshAccount(data.session);

        if (values.role === 'seller') {
          navigate('vendeur');
        } else {
          navigate('home');
        }
      } else {
        alert(
          'Inscription enregistrée. Vérifiez votre boîte e-mail pour confirmer votre adresse.'
        );
        navigate('connexion');
      }
    } catch (error) {
      alert(error.message || 'Inscription impossible.');
    }
  }

  // DÉCONNEXION
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setCurrentUser(null);
    setCurrentRole('customer');
    setCart([]);
    navigate('home');
  }

  // PANIER
  function addToCart(product) {
    if (!product?.id) {
      alert('Produit invalide.');
      return;
    }

    setCart(previous => {
      const existing = previous.find(
        item => String(item.product.id) === String(product.id)
      );

      if (existing) {
        return previous.map(item =>
          String(item.product.id) === String(product.id)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { product, quantity: 1 }];
    });

    alert('Produit ajouté au panier.');
  }

  function updateQuantity(productId, quantity) {
    setCart(previous =>
      previous.map(item =>
        String(item.product.id) === String(productId)
          ? { ...item, quantity: Math.max(1, Number(quantity) || 1) }
          : item
      )
    );
  }

  function removeFromCart(productId) {
    setCart(previous =>
      previous.filter(
        item => String(item.product.id) !== String(productId)
      )
    );
  }

  // COMMANDE WHATSAPP
  function checkoutCart() {
    if (!cart.length) {
      alert('Votre panier est vide.');
      return;
    }

    const lines = cart.map(item => {
      const name = item.product.name || item.product.title || 'Produit';
      const price = Number(item.product.price ?? item.product.prix ?? 0);

      return `${name} x${item.quantity} - ${(price * item.quantity).toLocaleString('fr-FR')} FCFA`;
    });

    const total = cart.reduce((sum, item) => {
      const price = Number(item.product.price ?? item.product.prix ?? 0);
      return sum + price * item.quantity;
    }, 0);

    const message = [
      'Bonjour Business Center International !',
      'Je souhaite commander les produits suivants :',
      ...lines,
      `TOTAL : ${total.toLocaleString('fr-FR')} FCFA`,
      'Merci de me communiquer les modalités de paiement.'
    ].join('\n');

    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  }

  function orderVisa(card) {
    const message =
      `Bonjour BCI, je souhaite commander la maquette ${card.name} (${card.theme}) au prix de ${card.price} FCFA.`;

    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  }

  // YALA AI
  function sendYalaMessage(event) {
    event?.preventDefault();

    const question = draft.trim();
    if (!question) return;

    setMessages(previous => [
      ...previous,
      { from: 'user', text: question }
    ]);

    const q = question.toLowerCase();

    let answer =
      'Merci pour votre message. Pour une demande particulière, contactez notre équipe sur WhatsApp au +226 55 01 60 18.';

    if (q.includes('bonjour') || q.includes('salut')) {
      answer = 'Bonjour et bienvenue chez Business Center International ! Que souhaitez-vous découvrir ?';
    } else if (q.includes('visa') || q.includes('carte')) {
      answer = 'Nous proposons des maquettes graphiques de cartes Visa. Consultez notre galerie pour découvrir les modèles.';
    } else if (q.includes('formation')) {
      answer = 'Vous pouvez retrouver nos formations dans la catégorie Formations de notre boutique.';
    } else if (q.includes('vendeur') || q.includes('vendre')) {
      answer = 'Vous pouvez créer un compte vendeur, compléter votre vérification et proposer vos produits sur la plateforme.';
    } else if (q.includes('administrateur') || q.includes('admin')) {
      answer = 'L’espace administrateur est réservé aux comptes autorisés par Business Center International.';
    } else if (q.includes('fondateur')) {
      answer = 'L’espace Fondateur est un espace privé réservé au compte fondateur autorisé.';
    } else if (q.includes('commande') || q.includes('achat')) {
      answer = 'Vous pouvez consulter les produits, les ajouter au panier et contacter notre équipe pour les modalités de commande.';
    } else if (q.includes('logo') || q.includes('design')) {
      answer = 'Retrouvez nos offres de logos et de designs dans les catégories correspondantes de la boutique.';
    } else if (q.includes('paiement') || q.includes('payer')) {
      answer = 'Pour les modalités de paiement de votre commande, contactez notre équipe sur WhatsApp au +226 55 01 60 18.';
    }

    setMessages(previous => [
      ...previous,
      { from: 'yala', text: answer }
    ]);

    setDraft('');
  }

  function openCategory(item) {
    setCategory(item);
    navigate('category');
  }

  function openProduct(product) {
    setSelectedProduct(product);
    navigate('produit');
  }

  function requireLogin(destination) {
    if (!currentUser) {
      navigate('connexion');
      return;
    }

    navigate(destination);
  }

  function openAdmin() {
    if (!currentUser) {
      navigate('connexion');
      return;
    }

    if (!hasAdminAccess) {
      alert('Cet espace est réservé aux administrateurs autorisés.');
      return;
    }

    navigate('admin');
  }

  function openFounder() {
    if (!currentUser) {
      navigate('connexion');
      return;
    }

    if (!isFounder) {
      alert('Cet espace est réservé au fondateur.');
      return;
    }

    navigate('fondateur');
  }

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const filteredCategories = categories.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // CHARGEMENT
  if (loadingSession) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: '#07111f',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <RefreshCw className="spin" size={32} />
          <p>Chargement de Business Center International...</p>
        </div>
      </div>
    );
  }

  // ESPACE FONDATEUR
  if (page === 'fondateur') {
    if (!currentUser || !isFounder) {
      return (
        <main className="bci-page">
          <h2>Accès réservé au fondateur</h2>
          <p>Connectez-vous avec le compte fondateur autorisé.</p>
          <button onClick={() => navigate('connexion')}>
            Se connecter
          </button>
          <button onClick={() => navigate('home')}>
            Retour à l'accueil
          </button>
        </main>
      );
    }

    return (
      <>
        <Fondateur
          onBack={() => navigate('home')}
          onLogout={handleLogout}
        />

        <main className="bci-page">
          <button onClick={() => navigate('admin-verifications')}>
            <ShieldCheck size={18} />
            Gérer les vérifications vendeurs
          </button>
        </main>
      </>
    );
  }

  // ESPACE ADMINISTRATEUR
  if (page === 'admin') {
    if (!currentUser || !hasAdminAccess) {
      return (
        <main className="bci-page">
          <h2>Accès administrateur non autorisé</h2>
          <p>Ce tableau de bord est réservé aux comptes autorisés.</p>
          <button onClick={() => navigate('home')}>
            Retour à l'accueil
          </button>
        </main>
      );
    }

    return (
      <>
        <Fondateur
          onBack={() => navigate('home')}
          onLogout={handleLogout}
        />

        <main className="bci-page">
          <h2>Administration de la plateforme</h2>
          <p>Gestion des vendeurs et contrôle de la marketplace.</p>

          <button onClick={() => navigate('admin-verifications')}>
            <ShieldCheck size={18} />
            Vérifications des vendeurs
          </button>

          <button onClick={() => navigate('home')}>
            <Home size={18} />
            Retour à l'accueil
          </button>
        </main>
      </>
    );
  }

  // VÉRIFICATIONS VENDEURS
  if (page === 'admin-verifications') {
    if (!currentUser || !hasAdminAccess) {
      return (
        <main className="bci-page">
          <h2>Accès non autorisé</h2>
          <button onClick={() => navigate('home')}>
            Retour à l'accueil
          </button>
        </main>
      );
    }

    return (
      <main className="bci-page">
        <button onClick={() => navigate(isFounder ? 'fondateur' : 'admin')}>
          ← Retour au tableau de bord
        </button>

        <AdminVerifications />
      </main>
    );
  }

  // ESPACE CLIENT
  if (page === 'client') {
    if (!currentUser) {
      navigate('connexion');
      return null;
    }

    return (
      <Client
        onBack={() => navigate('home')}
        onLogout={handleLogout}
      />
    );
  }

  // ESPACE VENDEUR
  if (page === 'vendeur') {
    if (!currentUser) {
      navigate('connexion');
      return null;
    }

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
      <Connexion
        onBack={() => navigate('home')}
        onLogin={handleLogin}
        onRegister={() => navigate('inscription')}
      />
    );
  }

  // INSCRIPTION
  if (page === 'inscription') {
    return (
      <Inscription
        onBack={() => navigate('home')}
        onLogin={() => navigate('connexion')}
        onRegister={handleRegister}
      />
    );
  }

  // BOUTIQUE
  if (page === 'boutique') {
    return (
      <div className="bci-page">
        <button onClick={() => navigate('home')}>
          ← Accueil
        </button>

        <Boutique
          onOpenProduct={openProduct}
          onAddToCart={addToCart}
        />
      </div>
    );
  }

  // PRODUIT
  if (page === 'produit') {
    return (
      <div className="bci-page">
        <Produit
          product={selectedProduct}
          onBack={() => navigate('boutique')}
          onAddToCart={addToCart}
        />
      </div>
    );
  }

  // PANIER
  if (page === 'panier') {
    return (
      <div className="bci-page">
        <Panier
          items={cart}
          onBack={() => navigate('boutique')}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
          onCheckout={checkoutCart}
        />
      </div>
    );
  }

  // GALERIE VISA
  if (page === 'visa') {
    return (
      <main className="bci-page">
        <button onClick={() => navigate('home')}>
          ← Accueil
        </button>

        <h1>Galerie des maquettes Visa</h1>

        <p>50 modèles graphiques disponibles de 500 à 2 500 FCFA.</p>

        <p>
          Ces modèles sont des maquettes graphiques et ne sont pas
          des cartes de paiement émises.
        </p>

        <div className="bci-grid">
          {visaCards.map(card => (
            <VisaCard
              key={card.id}
              card={card}
              onOrder={orderVisa}
            />
          ))}
        </div>
      </main>
    );
  }

  // CATÉGORIE
  if (page === 'category') {
    return (
      <main className="bci-page">
        <button onClick={() => navigate('home')}>
          ← Accueil
        </button>

        <h1>{category?.name || 'Catégorie'}</h1>
        <p>{category?.description}</p>

        <p>
          Retrouvez les produits de cette catégorie dans notre boutique générale.
        </p>

        <button onClick={() => navigate('boutique')}>
          Voir les produits <ArrowUpRight size={18} />
        </button>
      </main>
    );
  }

  // ACCUEIL
  return (
    <div className="bci-app">

      <header className="bci-header">
        <div
          className="bci-brand"
          onClick={() => navigate('home')}
          role="button"
          tabIndex={0}
        >
          <div className="bci-logo">BCI</div>
          <div>
            <strong>BUSINESS CENTER</strong>
            <small>INTERNATIONAL</small>
          </div>
        </div>

        <button
          className="bci-mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Ouvrir le menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <nav className={`bci-nav ${mobileMenu ? 'active' : ''}`}>
          <button onClick={() => navigate('home')}>
            <Home size={17} /> Accueil
          </button>

          <button onClick={() => navigate('boutique')}>
            <ShoppingBag size={17} /> Boutique
          </button>

          <button onClick={() => navigate('visa')}>
            <CreditCard size={17} /> Maquettes Visa
          </button>

          <button onClick={() => navigate('panier')}>
            <ShoppingCart size={17} /> Panier ({cartCount})
          </button>

          <button onClick={() => requireLogin('client')}>
            <User size={17} /> Espace client
          </button>

          <button onClick={() => requireLogin('vendeur')}>
            <Store size={17} /> Espace vendeur
          </button>

          <button onClick={openAdmin}>
            <LayoutDashboard size={17} /> Administrateur
          </button>

          <button onClick={openFounder}>
            <Crown size={17} /> Fondateur
          </button>

          {currentUser ? (
            <button onClick={handleLogout}>
              <LogOut size={17} /> Déconnexion
            </button>
          ) : (
            <>
              <button onClick={() => navigate('connexion')}>
                Se connecter
              </button>

              <button onClick={() => navigate('inscription')}>
                Créer un compte
              </button>
            </>
          )}
        </nav>
      </header>

      <main>

        <section className="bci-hero">
          <div className="bci-hero-content">
            <span className="bci-kicker">
              <Globe2 size={16} />
              UNE PLATEFORME INTERNATIONALE
            </span>

            <h1>
              BUSINESS CENTER
              <span> INTERNATIONAL</span>
            </h1>

            <p>
              Achetez, vendez et développez votre activité sur une
              plateforme qui rassemble les entrepreneurs et les produits
              numériques.
            </p>

            <div className="bci-hero-actions">
              <button onClick={() => navigate('boutique')}>
                Découvrir la boutique
                <ArrowUpRight size={18} />
              </button>

              <button onClick={() => navigate('inscription')}>
                Rejoindre la plateforme
              </button>
            </div>

            <div className="bci-hero-features">
              <span><Zap size={16} /> Accès en ligne</span>
              <span><ShieldCheck size={16} /> Espace sécurisé</span>
              <span><Globe2 size={16} /> Ouvert à tous</span>
            </div>
          </div>
        </section>

        <section className="bci-section">
          <div className="bci-section-heading">
            <div>
              <span className="bci-kicker">DÉCOUVRIR</span>
              <h2>Nos catégories</h2>
              <p>Explorez les différentes offres de la plateforme.</p>
            </div>
          </div>

          <div className="bci-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Rechercher une catégorie..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </div>

          <div className="bci-grid">
            {filteredCategories.map(item => {
              const Icon = item.icon;

              return (
                <button
                  className="bci-category-card"
                  key={item.id}
                  onClick={() => openCategory(item)}
                >
                  <Icon size={30} />
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <span>
                    Découvrir <ChevronRight size={16} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bci-section bci-marketplace">
          <div>
            <span className="bci-kicker">MARKETPLACE</span>
            <h2>Une boutique générale pour tous</h2>

            <p>
              Les produits du fondateur et ceux des vendeurs sont réunis
              dans un seul catalogue. Les clients peuvent découvrir les
              offres disponibles au même endroit.
            </p>

            <button onClick={() => navigate('boutique')}>
              Accéder à la boutique générale
              <ArrowUpRight size={18} />
            </button>
          </div>

          <ShoppingBag size={70} />
        </section>

        <section className="bci-section">
          <span className="bci-kicker">BCI DESIGN</span>
          <h2>Nos maquettes Visa</h2>

          <p>Découvrez nos modèles graphiques professionnels.</p>

          <button
            className="bci-button"
            onClick={() => navigate('visa')}
          >
            Voir les 50 modèles
            <CreditCard size={18} />
          </button>
        </section>

        {/* LES ESPACES DE LA PLATEFORME */}
        <section className="bci-section">
          <span className="bci-kicker">VOTRE COMPTE</span>
          <h2>Choisissez votre espace</h2>

          <div className="bci-grid">

            <button
              className="bci-space-card"
              onClick={() => requireLogin('client')}
            >
              <User size={32} />
              <h3>Espace client</h3>
              <p>Consultez vos achats et vos commandes.</p>
              <strong>Accéder à mon espace <ArrowUpRight size={16} /></strong>
            </button>

            <button
              className="bci-space-card"
              onClick={() => requireLogin('vendeur')}
            >
              <Store size={32} />
              <h3>Espace vendeur</h3>
              <p>Gérez votre boutique et vos produits.</p>
              <strong>Accéder à mon espace <ArrowUpRight size={16} /></strong>
            </button>

            <button
              className="bci-space-card"
              onClick={openAdmin}
            >
              <LayoutDashboard size={32} />
              <h3>Espace administrateur</h3>
              <p>Supervisez les activités et les vérifications.</p>
              <strong>Accès autorisé uniquement <ArrowUpRight size={16} /></strong>
            </button>

            <button
              className="bci-space-card"
              onClick={openFounder}
            >
              <Crown size={32} />
              <h3>Espace fondateur</h3>
              <p>Accédez au tableau de bord privé du fondateur.</p>
              <strong>Accès fondateur <ArrowUpRight size={16} /></strong>
            </button>

          </div>
        </section>

        <section className="bci-section bci-join">
          <h2>Vous souhaitez vendre sur BCI ?</h2>

          <p>
            Créez votre compte vendeur et préparez vos produits pour
            rejoindre la boutique générale.
          </p>

          <button onClick={() => navigate('inscription')}>
            Devenir vendeur <Store size={18} />
          </button>
        </section>

        <section className="bci-section bci-support">
          <Headphones size={35} />

          <div>
            <h2>Besoin d'aide ?</h2>
            <p>Notre équipe est disponible pour vous accompagner.</p>
          </div>

          <button
            onClick={() =>
              window.open(`https://wa.me/${WHATSAPP}`, '_blank')
            }
          >
            Nous contacter <MessageCircle size={18} />
          </button>
        </section>

      </main>

      <footer className="bci-footer">
        <h3>BUSINESS CENTER INTERNATIONAL</h3>

        <p>Une plateforme pour acheter, vendre et entreprendre.</p>

        <div className="bci-footer-links">
          <button onClick={() => navigate('home')}>Accueil</button>
          <button onClick={() => navigate('boutique')}>Boutique</button>
          <button onClick={() => navigate('panier')}>
            Panier ({cartCount})
          </button>
          <button onClick={() => navigate('connexion')}>Connexion</button>
          <button onClick={() => navigate('inscription')}>Inscription</button>
          <a href={CHARIOW} target="_blank" rel="noreferrer">
            Nos offres Chariow
          </a>
        </div>

        <small>
          © {new Date().getFullYear()} Business Center International.
          Tous droits réservés.
        </small>
      </footer>

      <button
        className="bci-yala-button"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Ouvrir YALA AI"
      >
        {chatOpen ? <X /> : <MessageCircle />}
        {!chatOpen && <span>YALA AI</span>}
      </button>

      {chatOpen && (
        <div className="bci-chat-window">

          <div className="bci-chat-header">
            <div>
              <Sparkles size={18} />
              <strong>YALA AI</strong>
              <small>Assistant BCI</small>
            </div>

            <button onClick={() => setChatOpen(false)}>
              <X size={19} />
            </button>
          </div>

          <div className="bci-chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`bci-chat-message ${message.from === 'user' ? 'user' : 'yala'}`}
              >
                {message.text}
              </div>
            ))}
          </div>

          <form
            className="bci-chat-form"
            onSubmit={sendYalaMessage}
          >
            <input
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder="Écrivez votre message..."
            />

            <button type="submit" aria-label="Envoyer">
              <Send size={18} />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
