
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight, Menu, X, MessageCircle, ShoppingBag,
  Sparkles, ShieldCheck, Zap, BookOpen, GraduationCap,
  KeyRound, Send, CreditCard, ChevronRight, Crown,
  CheckCircle2, Globe2, Headphones, Palette, Layers3
} from 'lucide-react';
import './style.css';

const CHARIOW = 'https://rjrbcbpv.mychariow.market/';
const WHATSAPP = '22655016018';

const cards = [
  {
    id: 'black',
    name: 'Noir & Or',
    tier: 'SIGNATURE',
    price: 2000,
    desc: 'Prestige, élégance et finition dorée.',
    style: 'black',
    icon: '✦'
  },
  {
    id: 'blue',
    name: 'Bleu électrique',
    tier: 'MODERNE',
    price: 1500,
    desc: 'Une identité numérique lumineuse.',
    style: 'blue',
    icon: '◈'
  },
  {
    id: 'green',
    name: 'Vert Émeraude',
    tier: 'ÉLÉGANT',
    price: 1500,
    desc: 'Un style raffiné et distingué.',
    style: 'green',
    icon: '✧'
  },
  {
    id: 'silver',
    name: 'Argent',
    tier: 'ESSENTIEL',
    price: 1000,
    desc: 'Une ligne sobre et minimaliste.',
    style: 'silver',
    icon: '◇'
  }
];

const catalogue = [
  {
    icon: GraduationCap,
    number: '01',
    title: 'Formations',
    description: 'Développe tes compétences et apprends de nouvelles stratégies pour faire progresser tes projets.',
    tags: ['Apprentissage', 'Business'],
    cta: 'Explorer les formations'
  },
  {
    icon: BookOpen,
    number: '02',
    title: 'E-books',
    description: 'Des guides pratiques et des ressources numériques pour apprendre à ton propre rythme.',
    tags: ['Guides', 'Ressources'],
    cta: 'Découvrir les e-books'
  },
  {
    icon: KeyRound,
    number: '03',
    title: 'Licences digitales',
    description: 'Découvre des licences et des ressources pour développer tes activités numériques.',
    tags: ['PLR', 'MRR', 'Business'],
    cta: 'Voir les licences'
  },
  {
    icon: Palette,
    number: '04',
    title: 'Logos & Designs',
    description: 'Des créations graphiques pour donner une identité professionnelle à ton activité.',
    tags: ['Identité visuelle', 'Design'],
    cta: 'Voir les créations'
  }
];

const services = [
  {
    icon: ShieldCheck,
    title: 'Expérience transparente',
    text: 'Des informations claires sur les produits et les services.'
  },
  {
    icon: Zap,
    title: 'Accès simplifié',
    text: 'Retrouve les offres disponibles depuis notre boutique.'
  },
  {
    icon: Headphones,
    title: 'Assistance client',
    text: 'Une équipe joignable pour répondre à tes questions.'
  }
];

function formatPrice(price) {
  return price.toLocaleString('fr-FR') + ' FCFA';
}

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

function VisaCard({ card, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`visa-card ${card.style} ${selected ? 'chosen' : ''}`}
      onClick={() => onSelect(card)}
      aria-pressed={selected}
      aria-label={`Sélectionner la carte ${card.name}`}
    >
      <div className="card-top">
        <span className="card-brand">
          BUSINESS
          <br />
          CENTER
        </span>
        <span className="card-tag">{card.tier}</span>
      </div>

      <div className="card-chip-row">
        <div className="chip">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="contact-wave">)))</span>
      </div>

      <div className="card-bottom">
        <span className="card-mark">{card.icon}</span>
        <span className="visa-word">VISA</span>
      </div>

      <div className="card-shine" />
    </button>
  );
}

function App() {
  const [chosen, setChosen] = useState(cards[0]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Bonjour ! Bienvenue chez Business Center International. Comment pouvons-nous t’aider aujourd’hui ?'
    }
  ]);

  const sendMessage = () => {
    const text = draft.trim();
    if (!text) return;

    setMessages(current => [
      ...current,
      { from: 'user', text }
    ]);

    setDraft('');

    const lower = text.toLowerCase();
    let answer =
      'Merci pour ton message. Pour obtenir une réponse personnalisée, contacte notre administration sur WhatsApp.';

    if (lower.includes('visa') || lower.includes('carte')) {
      answer = 'Tu peux découvrir nos quatre modèles de cartes illustratives dans la section Cartes Visa. Sélectionne ton style pour demander des informations.';
    } else if (lower.includes('formation')) {
      answer = 'Retrouve nos formations disponibles dans la boutique officielle Business Center sur Chariow.';
    } else if (lower.includes('ebook') || lower.includes('e-book')) {
      answer = 'Nos ressources et e-books sont accessibles depuis notre boutique officielle.';
    } else if (lower.includes('licence')) {
      answer = 'Découvre les licences digitales proposées dans notre catalogue Chariow.';
    } else if (lower.includes('logo') || lower.includes('design')) {
      answer = 'Notre espace créatif propose des solutions graphiques pour valoriser ton activité.';
    }

    setMessages(current => [
      ...current,
      { from: 'bot', text: answer }
    ]);
  };

  const closeMenu = () => setMobileMenu(false);

  return (
    <>
      <header className="nav">
        <a className="brand" href="#home" onClick={closeMenu}>
          <span className="brand-icon">
            <Crown size={23} />
          </span>
          <span className="brand-name">
            BUSINESS CENTER
            <small>INTERNATIONAL</small>
          </span>
        </a>

        <nav className={mobileMenu ? 'open' : ''}>
          <a href="#home" onClick={closeMenu}>Accueil</a>
          <a href="#cards" onClick={closeMenu}>Cartes Visa</a>
          <a href="#catalog" onClick={closeMenu}>Catalogue</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#about" onClick={closeMenu}>À propos</a>
          <a
            href={CHARIOW}
            target="_blank"
            rel="noreferrer"
            className="nav-shop"
            onClick={closeMenu}
          >
            Boutique <ArrowUpRight size={16} />
          </a>
        </nav>

        <button
          type="button"
          className="menu-btn"
          onClick={() => setMobileMenu(value => !value)}
          aria-label="Ouvrir le menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-grid-pattern" />
          <div className="hero-glow" />
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="dot" />
              L'UNIVERS DU BUSINESS DIGITAL
            </div>

            <div className="hero-pretitle">
              <Crown size={15} />
              BUSINESS CENTER INTERNATIONAL
            </div>

            <h1>
              Donne une nouvelle
              <br />
              dimension à ton
              <br />
              <em>ambition digitale.</em>
            </h1>

            <p>
              Formations, e-books, licences, créations graphiques
              et solutions digitales : découvre un univers conçu
              pour accompagner tes ambitions.
            </p>

            <div className="hero-actions">
              <a className="btn primary" href="#catalog">
                Explorer le catalogue
                <ChevronRight size={18} />
              </a>
              <a
                className="btn secondary"
                href={CHARIOW}
                target="_blank"
                rel="noreferrer"
              >
                Boutique officielle
                <ArrowUpRight size={18} />
              </a>
            </div>

            <div className="trust">
              <span><ShieldCheck size={16} /> Informations transparentes</span>
              <span><Zap size={16} /> Univers digital</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />

            <div className="floating-label">
              <Sparkles size={16} />
              COLLECTION SIGNATURE
            </div>

            <div className="hero-main-card">
              <VisaCard
                card={cards[0]}
                selected={false}
                onSelect={() => {
                  document.getElementById('cards')?.scrollIntoView({
                    behavior: 'smooth'
                  });
                }}
              />
            </div>

            <div className="hero-card-back">
              <VisaCard
                card={cards[1]}
                selected={false}
                onSelect={() => {
                  document.getElementById('cards')?.scrollIntoView({
                    behavior: 'smooth'
                  });
                }}
              />
            </div>

            <div className="visual-caption">
              <span className="caption-line" />
              <span>ÉLÉGANCE · INNOVATION · AMBITION</span>
            </div>
          </div>

          <div className="hero-bottom-line">
            <span>BUSINESS</span>
            <span className="hero-line" />
            <span>INNOVATION</span>
            <span className="hero-line" />
            <span>OPPORTUNITÉS</span>
          </div>
        </section>

        <section className="intro-strip">
          <div className="intro-strip-inner">
            <span className="intro-star">✦</span>
            <p>
              L'excellence digitale commence par les bons outils,
              les bonnes idées et les bonnes opportunités.
            </p>
            <span className="intro-star">✦</span>
          </div>
        </section>

        <section id="cards" className="section cards-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">COLLECTION BUSINESS CENTER</div>
              <h2>Le style a son identité.</h2>
            </div>
            <p>
              Découvre nos modèles illustratifs.
              <br />
              Choisis le style qui te correspond.
            </p>
          </div>

          <div className="cards-grid">
            {cards.map(card => (
              <div className="card-tile" key={card.id}>
                <VisaCard
                  card={card}
                  selected={chosen.id === card.id}
                  onSelect={setChosen}
                />
                <div className="tile-details">
                  <div>
                    <span className="tile-category">{card.tier}</span>
                    <h3>{card.name}</h3>
                    <p>{card.desc}</p>
                  </div>
                  <strong>{formatPrice(card.price)}</strong>
                </div>
              </div>
            ))}
          </div>

          <div className="selected-panel">
            <div className="selected-info">
              <span className="selected-label">
                <span className="dot" />
                TA SÉLECTION
              </span>
              <h3>{chosen.name} · Business Center</h3>
              <p>
                Modèle graphique illustratif. Il ne s'agit pas
                d'une carte bancaire émise ou d'un moyen de paiement.
              </p>
            </div>
            <a
              className="btn primary"
              href={whatsappLink(
                `Bonjour, je souhaite obtenir des informations sur le modèle illustratif ${chosen.name} de Business Center.`
              )}
              target="_blank"
              rel="noreferrer"
            >
              Demander des informations
              <ArrowUpRight size={17} />
            </a>
          </div>
        </section>

        <section id="catalog" className="section catalog-section">
          <div className="section-heading">
            <div>
              <div className="eyebrow">DÉCOUVRE NOS UNIVERS</div>
              <h2>Un monde de possibilités.</h2>
            </div>
            <a
              className="text-link"
              href={CHARIOW}
              target="_blank"
              rel="noreferrer"
            >
              Boutique complète <ArrowUpRight size={16} />
            </a>
          </div>

          <div className="catalog-grid">
            {catalogue.map(item => {
              const Icon = item.icon;

              return (
                <a
                  className="catalog-card"
                  key={item.title}
                  href={CHARIOW}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="catalog-card-top">
                    <div className="catalog-icon">
                      <Icon size={24} />
                    </div>
                    <span className="catalog-number">{item.number}</span>
                  </div>

                  <div className="catalog-card-content">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>

                  <div className="catalog-tags">
                    {item.tags.map(tag => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <span className="catalog-cta">
                    {item.cta}
                    <ArrowUpRight size={17} />
                  </span>
                </a>
              );
            })}
          </div>

          <div className="shop-banner">
            <div className="banner-icon">
              <ShoppingBag size={30} />
            </div>
            <div className="banner-copy">
              <span className="eyebrow">BOUTIQUE OFFICIELLE</span>
              <h3>Ton prochain projet commence ici.</h3>
              <p>
                Explore les produits et ressources disponibles
                dans notre boutique en ligne.
              </p>
            </div>
            <a
              href={CHARIOW}
              target="_blank"
              rel="noreferrer"
              className="btn primary"
            >
              Visiter la boutique
              <ArrowUpRight size={18} />
            </a>
          </div>
        </section>

        <section id="services" className="section services-section">
          <div className="section-heading centered-heading">
            <div>
              <div className="eyebrow">NOTRE ENGAGEMENT</div>
              <h2>Une expérience pensée pour toi.</h2>
              <p className="heading-description">
                Nous voulons rendre la découverte de nos offres
                simple, claire et agréable.
              </p>
            </div>
          </div>

          <div className="services-grid">
            {services.map(service => {
              const Icon = service.icon;

              return (
                <div className="service-card" key={service.title}>
                  <div className="service-icon">
                    <Icon size={25} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <CheckCircle2 className="service-check" size={18} />
                </div>
              );
            })}
          </div>
        </section>

        <section id="about" className="section about-section">
          <div className="about-content">
            <div className="eyebrow">L'IDENTITÉ BUSINESS CENTER</div>
            <h2>
              Construire.
              <br />
              Apprendre.
              <br />
              <em>Évoluer.</em>
            </h2>
            <p>
              Business Center International est un espace dédié
              aux ressources digitales, à la créativité et aux
              opportunités entrepreneuriales.
            </p>

            <div className="about-points">
              <span><CheckCircle2 size={17} /> Ressources numériques</span>
              <span><CheckCircle2 size={17} /> Solutions créatives</span>
              <span><CheckCircle2 size={17} /> Accompagnement client</span>
            </div>

            <a
              className="btn secondary"
              href={whatsappLink(
                'Bonjour, je souhaite contacter Business Center International.'
              )}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={17} />
              Contacter notre équipe
            </a>
          </div>

          <div className="about-visual">
            <div className="about-orb">
              <div className="orb-ring ring-one" />
              <div className="orb-ring ring-two" />
              <div className="orb-core">
                <Crown size={42} />
                <span>BCI</span>
                <small>INTERNATIONAL</small>
              </div>
            </div>
            <div className="about-floating floating-top">
              <Globe2 size={18} />
              <span>VISION INTERNATIONALE</span>
            </div>
            <div className="about-floating floating-bottom">
              <Layers3 size={18} />
              <span>UNIVERS DIGITAL</span>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="final-cta-glow" />
          <span className="eyebrow">BUSINESS CENTER INTERNATIONAL</span>
          <h2>
            Prêt à passer
            <br />
            <em>à la prochaine étape ?</em>
          </h2>
          <p>
            Explore nos ressources et découvre les opportunités
            disponibles dans notre boutique.
          </p>
          <a
            className="btn primary"
            href={CHARIOW}
            target="_blank"
            rel="noreferrer"
          >
            Découvrir la boutique
            <ArrowUpRight size={18} />
          </a>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <a className="brand" href="#home">
            <span className="brand-icon"><Crown size={22} /></span>
            <span className="brand-name">
              BUSINESS CENTER
              <small>INTERNATIONAL</small>
            </span>
          </a>

          <p>
            Apprends · Entreprends · Réussis
          </p>

          <div className="footer-links">
            <a href="#home">Accueil</a>
            <a href="#catalog">Catalogue</a>
            <a href="#about">À propos</a>
            <a href={CHARIOW} target="_blank" rel="noreferrer">Boutique</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Business Center International.
            Tous droits réservés.
          </span>
          <span>Cartes illustratives uniquement.</span>
        </div>
      </footer>

      <a
        className="whatsapp-fab"
        href={whatsappLink(
          'Bonjour, je souhaite obtenir des informations sur Business Center International.'
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="Contacter Business Center sur WhatsApp"
      >
        <MessageCircle size={22} />
      </a>

      <button
        type="button"
        className="chat-fab"
        onClick={() => setChatOpen(true)}
        aria-label="Ouvrir l'assistant"
      >
        <MessageCircle size={21} />
        <span>Besoin d'aide ?</span>
      </button>

      {chatOpen && (
        <div className="chat-box">
          <div className="chat-head">
            <div className="bot-avatar"><Crown size={19} /></div>
            <div>
              <strong>Assistant Business Center</strong>
              <small>Assistant d'orientation</small>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Fermer l'assistant"
            >
              <X />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                className={`bubble ${message.from}`}
                key={index}
              >
                {message.text}
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input
              value={draft}
              onChange={event => setDraft(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') sendMessage();
              }}
              placeholder="Écris ton message..."
              aria-label="Ton message"
            />
            <button
              type="button"
              onClick={sendMessage}
              aria-label="Envoyer le message"
            >
              <Send size={17} />
            </button>
          </div>

          <a
            className="chat-whatsapp"
            href={whatsappLink(
              'Bonjour, je souhaite joindre Business Center International.'
            )}
            target="_blank"
            rel="noreferrer"
          >
            Parler à notre équipe sur WhatsApp
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

            </a>
          </div>
        </section>

        <section id="services" className="section services-section">
          <div className="section-heading centered-heading">
            <div>
              <div className="eyebrow">NOTRE ENGAGEMENT</div>
              <h2>Une expérience pensée pour toi.</h2>
              <p className="heading-description">
                Nous voulons rendre la découverte de nos offres
                simple, claire et agréable.
              </p>
            </div>
          </div>

          <div className="services-grid">
            {services.map(service => {
              const Icon = service.icon;

              return (
                <div className="service-card" key={service.title}>
                  <div className="service-icon">
                    <Icon size={25} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                  <CheckCircle2 className="service-check" size={18} />
                </div>
              );
            })}
          </div>
        </section>

        <section id="about" className="section about-section">
          <div className="about-content">
            <div className="eyebrow">L'IDENTITÉ BUSINESS CENTER</div>

            <h2>
              Construire.
              <br />
              Apprendre.
              <br />
              <em>Évoluer.</em>
            </h2>

            <p>
              Business Center International est un espace dédié
              aux ressources digitales, à la créativité et aux
              opportunités entrepreneuriales.
            </p>

            <div className="about-points">
              <span><CheckCircle2 size={17} /> Ressources numériques</span>
              <span><CheckCircle2 size={17} /> Solutions créatives</span>
              <span><CheckCircle2 size={17} /> Accompagnement client</span>
            </div>

            <a
              className="btn secondary"
              href={whatsappLink(
                'Bonjour, je souhaite contacter Business Center International.'
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} />
              Contacter notre équipe
            </a>
          </div>

          <div className="about-visual">
            <div className="about-orb">
              <div className="orb-ring ring-one" />
              <div className="orb-ring ring-two" />

              <div className="orb-core">
                <Crown size={42} />
                <span>BCI</span>
                <small>INTERNATIONAL</small>
              </div>
            </div>

            <div className="about-floating floating-top">
              <Globe2 size={18} />
              <span>VISION INTERNATIONALE</span>
            </div>

            <div className="about-floating floating-bottom">
              <Layers3 size={18} />
              <span>UNIVERS DIGITAL</span>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="final-cta-glow" />

          <span className="eyebrow">
            BUSINESS CENTER INTERNATIONAL
          </span>

          <h2>
            Prêt à passer
            <br />
            <em>à la prochaine étape ?</em>
          </h2>

          <p>
            Explore nos ressources et découvre les opportunités
            disponibles dans notre boutique.
          </p>

          <a
            className="btn primary"
            href={CHARIOW}
            target="_blank"
            rel="noopener noreferrer"
          >
            Découvrir la boutique
            <ArrowUpRight size={18} />
          </a>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <a className="brand" href="#home">
            <span className="brand-icon">
              <Crown size={22} />
            </span>

            <span className="brand-name">
              BUSINESS CENTER
              <small>INTERNATIONAL</small>
            </span>
          </a>

          <p>Apprends · Entreprends · Réussis</p>

          <div className="footer-links">
            <a href="#home">Accueil</a>
            <a href="#catalog">Catalogue</a>
            <a href="#about">À propos</a>
            <a href={CHARIOW} target="_blank" rel="noopener noreferrer">
              Boutique
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Business Center International.
            Tous droits réservés.
          </span>

          <span>Cartes illustratives uniquement.</span>
        </div>
      </footer>

      <a
        className="whatsapp-fab"
        href={whatsappLink(
          'Bonjour, je souhaite obtenir des informations sur Business Center International.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contacter Business Center sur WhatsApp"
      >
        <MessageCircle size={22} />
      </a>

      <button
        type="button"
        className="chat-fab"
        onClick={() => setChatOpen(true)}
        aria-label="Ouvrir l'assistant"
      >
        <MessageCircle size={21} />
        <span>Besoin d'aide ?</span>
      </button>

      {chatOpen && (
        <div className="chat-box">
          <div className="chat-head">
            <div className="bot-avatar">
              <Crown size={19} />
            </div>

            <div>
              <strong>Assistant Business Center</strong>
              <small>Assistant automatique</small>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Fermer l'assistant"
            >
              <X />
            </button>
          </div>

          <div className="chat-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div
                className={`bubble ${message.from}`}
                key={index}
              >
                {message.text}
              </div>
            ))}
          </div>

          <form
            className="chat-input"
            onSubmit={event => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder="Écris ton message..."
              aria-label="Ton message"
            />

            <button
              type="submit"
              aria-label="Envoyer le message"
              disabled={!draft.trim()}
            >
              <Send size={17} />
            </button>
          </form>

          <a
            className="chat-whatsapp"
            href={whatsappLink(
              'Bonjour, je souhaite joindre Business Center International.'
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            Parler à notre équipe sur WhatsApp
            <ArrowUpRight size={15} />
          </a>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
