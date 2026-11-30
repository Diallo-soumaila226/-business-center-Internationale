import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight, Menu, X, MessageCircle, ShoppingBag, Sparkles, ShieldCheck,
  Zap, BookOpen, GraduationCap, KeyRound, Send, ChevronRight, Crown,
  CheckCircle2, Globe2, Headphones, Palette, Layers3, CreditCard, Search,
  Home, Image, Info
} from 'lucide-react';
import './style.css';

const CHARIOW = 'https://rjrbcbpv.mychariow.market/';
const WHATSAPP = '22655016018';

const cardThemes = [
  ['Noir & Or', 'black', 'Prestige et élégance', 2000],
  ['Bleu électrique', 'blue', 'Énergie et modernité', 1500],
  ['Vert Émeraude', 'green', 'Raffinement distinctif', 1500],
  ['Argent Cristal', 'silver', 'Sobriété lumineuse', 1000],
  ['Or Royal', 'gold', 'Finition dorée premium', 2500],
  ['Bordeaux Luxe', 'burgundy', 'Caractère et distinction', 2000],
  ['Violet Impérial', 'purple', 'Créativité élégante', 1800],
  ['Rose Champagne', 'rose', 'Douceur et prestige', 1800],
  ['Bleu Océan', 'ocean', 'Profondeur et confiance', 1500],
  ['Cuivre Élégant', 'copper', 'Chaleur métallique', 1800]
];

const cards = Array.from({ length: 50 }, (_, i) => {
  const theme = cardThemes[i % cardThemes.length];
  const edition = Math.floor(i / cardThemes.length) + 1;
  return {
    id: `card-${i + 1}`,
    name: edition === 1 ? theme[0] : `${theme[0]} ${edition}`,
    style: theme[1],
    desc: theme[2],
    price: theme[3] + (i >= 20 ? ((i % 3) * 100) : 0),
    tier: ['SIGNATURE', 'MODERNE', 'ÉLÉGANT', 'ESSENTIEL'][i % 4],
    number: String(i + 1).padStart(2, '0'),
    icon: ['✦', '◈', '✧', '◇', '✺'][i % 5]
  };
});

const catalogue = [
  { id: 'formations', icon: GraduationCap, number: '01', title: 'Formations', description: 'Développe tes compétences avec des formations pratiques pour tes projets et ton activité.', tags: ['Apprentissage', 'Business'], cta: 'Explorer les formations' },
  { id: 'ebooks', icon: BookOpen, number: '02', title: 'E-books', description: 'Des guides pratiques et des ressources numériques pour apprendre à ton rythme.', tags: ['Guides', 'Ressources'], cta: 'Découvrir les e-books' },
  { id: 'licences', icon: KeyRound, number: '03', title: 'Licences digitales', description: 'Découvre les licences PLR, MRR, RR et autres ressources pour tes activités.', tags: ['PLR', 'MRR', 'RR'], cta: 'Voir les licences' },
  { id: 'logos', icon: Crown, number: '04', title: 'Logos', description: 'Des identités visuelles professionnelles pour donner du caractère à ta marque.', tags: ['Identité visuelle', 'Logo'], cta: 'Voir les logos' },
  { id: 'designs', icon: Palette, number: '05', title: 'Designs', description: 'Des créations graphiques pour communiquer et valoriser tes offres.', tags: ['Affiches', 'Design'], cta: 'Voir les designs' }
];

const services = [
  { icon: ShieldCheck, title: 'Expérience transparente', text: 'Des informations claires sur les produits et les services.' },
  { icon: Zap, title: 'Accès simplifié', text: 'Retrouve les offres disponibles depuis notre boutique.' },
  { icon: Headphones, title: 'Assistance client', text: 'Une équipe joignable pour répondre à tes questions.' }
];

const money = n => `${n.toLocaleString('fr-FR')} FCFA`;
const wa = message => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

function VisaCard({ card, selected, onSelect }) {
  return (
    <button type="button" className={`visa-card ${card.style} ${selected ? 'chosen' : ''}`}
      onClick={() => onSelect?.(card)} aria-pressed={!!selected}
      aria-label={`Sélectionner ${card.name}`}>
      <div className="card-top">
        <span className="card-brand">BUSINESS<br />CENTER</span>
        <span className="card-tag">{card.tier}</span>
      </div>
      <div className="card-chip-row">
        <div className="chip"><i /><i /><i /><i /><i /><i /></div>
        <span className="contact-wave">)))</span>
      </div>
      <div className="card-bottom"><span className="card-mark">{card.icon}</span><span className="visa-word">VISA</span></div>
      <span className="card-shine" />
      <span className="card-number">{card.number || '•••• •••• ••••'}</span>
    </button>
  );
}

function App() {
  const [chosen, setChosen] = useState(cards[0]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [page, setPage] = useState('home');
  const [search, setSearch] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Bonjour ! Bienvenue chez Business Center International. Je peux te renseigner sur nos cartes graphiques, formations, e-books, licences, logos et designs.' }]);

  const filteredCards = useMemo(() => cards.filter(c => `${c.name} ${c.style} ${c.desc}`.toLowerCase().includes(search.toLowerCase())), [search]);

  function navigate(next) {
    setPage(next);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function sendMessage(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const q = text.toLowerCase();
    let answer = 'Merci pour ton message. Je ne dispose pas encore de cette information. Tu peux contacter directement notre administration sur WhatsApp pour obtenir une réponse personnalisée.';
    if (q.includes('carte') || q.includes('visa')) answer = 'Nous proposons 50 maquettes graphiques de cartes, à des tarifs compris entre 1 000 et 2 500 FCFA selon le modèle. Ce sont des créations visuelles, pas des cartes bancaires émises ou activées.';
    else if (q.includes('formation')) answer = 'Nos formations sont présentées dans notre boutique officielle Chariow. Ouvre la rubrique Formations puis consulte les offres disponibles.';
    else if (q.includes('ebook') || q.includes('e-book') || q.includes('livre')) answer = 'Tu peux découvrir les e-books et ressources numériques dans la boutique officielle Business Center.';
    else if (q.includes('licence') || q.includes('plr') || q.includes('mrr') || q.includes('rr')) answer = 'La rubrique Licences présente les ressources PLR, MRR, RR et autres licences numériques disponibles.';
    else if (q.includes('logo')) answer = 'Les logos personnalisés et modèles seront présentés dans la galerie Logos. Pour une commande, contacte-nous sur WhatsApp.';
    else if (q.includes('design') || q.includes('affiche')) answer = 'Les créations graphiques seront présentées dans la galerie Designs. Contacte-nous pour discuter de ton besoin.';
    else if (q.includes('prix') || q.includes('tarif')) answer = 'Les maquettes de cartes sont proposées entre 1 000 et 2 500 FCFA. Les logos et designs sont prévus entre 1 000 et 2 000 FCFA.';
    else if (q.includes('bonjour') || q.includes('salut')) answer = 'Bonjour et bienvenue ! Que souhaites-tu découvrir aujourd’hui ?';
    else if (q.includes('contact') || q.includes('whatsapp') || q.includes('administration')) answer = 'Tu peux parler directement à notre équipe en cliquant sur le bouton WhatsApp ci-dessous.';
    setMessages(current => [...current, { from: 'user', text }, { from: 'bot', text: answer }]);
    setDraft('');
  }

  function buyCard(card) {
    window.open(wa(`Bonjour Business Center, je souhaite commander la maquette graphique "${card.name}" au prix de ${money(card.price)}. Merci de m'indiquer les modalités.`), '_blank', 'noopener,noreferrer');
  }

  const activeCategory = catalogue.find(item => item.id === page);

  return <>
    <header className="nav">
      <a className="brand" href="#home" onClick={e => { e.preventDefault(); navigate('home'); }}>
        <span className="brand-icon"><Crown size={23} /></span>
        <span className="brand-name">BUSINESS CENTER<small>INTERNATIONAL</small></span>
      </a>
      <nav className={mobileMenu ? 'open' : ''}>
        <button onClick={() => navigate('home')}>Accueil</button>
        <button onClick={() => navigate('cards')}>Cartes Visa</button>
        {catalogue.map(item => <button key={item.id} onClick={() => navigate(item.id)}>{item.title}</button>)}
        <a href={CHARIOW} target="_blank" rel="noreferrer" className="nav-shop">Boutique <ArrowUpRight size={16} /></a>
      </nav>
      <button type="button" className="menu-btn" onClick={() => setMobileMenu(v => !v)} aria-label="Menu">{mobileMenu ? <X /> : <Menu />}</button>
    </header>

    {page === 'home' && <main id="home">
      <section className="hero">
        <div className="hero-grid-pattern" /><div className="hero-glow" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="dot" /> L'UNIVERS DU BUSINESS DIGITAL</div>
          <div className="hero-pretitle"><Crown size={15} /> BUSINESS CENTER INTERNATIONAL</div>
          <h1>Donne une nouvelle<br />dimension à ton<br /><em>ambition digitale.</em></h1>
          <p>Formations, e-books, licences, cartes graphiques et créations visuelles : découvre un univers conçu pour accompagner tes ambitions.</p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => navigate('cards')}>Découvrir les cartes <ChevronRight size={18} /></button>
            <a className="btn secondary" href={CHARIOW} target="_blank" rel="noreferrer">Boutique officielle <ArrowUpRight size={18} /></a>
          </div>
          <div className="trust"><span><ShieldCheck size={16} /> Informations transparentes</span><span><Zap size={16} /> Univers digital</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
          <div className="floating-label"><Sparkles size={16} /> COLLECTION SIGNATURE</div>
          <div className="hero-main-card"><VisaCard card={cards[0]} /></div>
          <div className="hero-card-back"><VisaCard card={cards[1]} /></div>
          <div className="visual-caption"><span className="caption-line" /><span>ÉLÉGANCE · INNOVATION · AMBITION</span></div>
        </div>
        <div className="hero-bottom-line"><span>BUSINESS</span><span className="hero-line" /><span>INNOVATION</span><span className="hero-line" /><span>OPPORTUNITÉS</span></div>
      </section>

      <section className="intro-strip"><div className="intro-strip-inner"><span className="intro-star">✦</span><p>L'excellence digitale commence par les bons outils, les bonnes idées et les bonnes opportunités.</p><span className="intro-star">✦</span></div></section>

      <section className="section">
        <div className="section-heading"><div><div className="eyebrow">NOS UNIVERS</div><h2>Explore nos collections.</h2></div><p>Accède directement à l'espace qui t'intéresse.</p></div>
        <div className="catalog-grid">
          <button className="catalog-card" onClick={() => navigate('cards')}><div className="catalog-card-top"><div className="catalog-icon"><CreditCard /></div><span className="catalog-number">50</span></div><div className="catalog-card-content"><h3>Cartes Visa</h3><p>50 maquettes graphiques élégantes et modernes.</p></div><div className="catalog-tags"><span>Maquettes</span><span>500–2 500 FCFA</span></div><span className="catalog-cta">Explorer les modèles <ArrowUpRight size={17} /></span></button>
          {catalogue.map(item => { const Icon = item.icon; return <button className="catalog-card" key={item.id} onClick={() => navigate(item.id)}><div className="catalog-card-top"><div className="catalog-icon"><Icon size={24} /></div><span className="catalog-number">{item.number}</span></div><div className="catalog-card-content"><h3>{item.title}</h3><p>{item.description}</p></div><div className="catalog-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div><span className="catalog-cta">{item.cta} <ArrowUpRight size={17} /></span></button>; })}
        </div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading centered-heading"><div><div className="eyebrow">NOTRE ENGAGEMENT</div><h2>Une expérience pensée pour toi.</h2><p className="heading-description">Nous voulons rendre la découverte de nos offres simple, claire et agréable.</p></div></div>
        <div className="services-grid">{services.map(service => { const Icon = service.icon; return <div className="service-card" key={service.title}><div className="service-icon"><Icon size={25} /></div><h3>{service.title}</h3><p>{service.text}</p><CheckCircle2 className="service-check" size={18} /></div>; })}</div>
      </section>

      <section className="section about-section" id="about">
        <div className="about-content"><div className="eyebrow">L'IDENTITÉ BUSINESS CENTER</div><h2>Construire.<br />Apprendre.<br /><em>Évoluer.</em></h2><p>Business Center International est un espace dédié aux ressources digitales, à la créativité et aux opportunités entrepreneuriales.</p><div className="about-points"><span><CheckCircle2 size={17} /> Ressources numériques</span><span><CheckCircle2 size={17} /> Solutions créatives</span><span><CheckCircle2 size={17} /> Accompagnement client</span></div><a className="btn secondary" href={wa('Bonjour, je souhaite contacter Business Center International.')} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Contacter notre équipe</a></div>
        <div className="about-visual"><div className="about-orb"><div className="orb-ring ring-one" /><div className="orb-ring ring-two" /><div className="orb-core"><Crown size={42} /><span>BCI</span><small>INTERNATIONAL</small></div></div><div className="about-floating floating-top"><Globe2 size={18} /><span>VISION INTERNATIONALE</span></div><div className="about-floating floating-bottom"><Layers3 size={18} /><span>UNIVERS DIGITAL</span></div></div>
      </section>
      <section className="final-cta"><div className="final-cta-glow" /><span className="eyebrow">BUSINESS CENTER INTERNATIONAL</span><h2>Prêt à passer<br /><em>à la prochaine étape ?</em></h2><p>Explore nos ressources et découvre les opportunités disponibles dans notre boutique.</p><a className="btn primary" href={CHARIOW} target="_blank" rel="noreferrer">Découvrir la boutique <ArrowUpRight size={18} /></a></section>
    </main>}

    {page === 'cards' && <main className="page-main">
      <section className="page-hero"><div className="eyebrow">COLLECTION BUSINESS CENTER</div><h1>50 modèles.<br /><em>Un style à ton image.</em></h1><p>Choisis ta maquette graphique préférée et contacte-nous pour commander.</p><div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un modèle..." /></div></section>
      <section className="section cards-section"><div className="section-heading"><div><div className="eyebrow">GALERIE COMPLÈTE</div><h2>{filteredCards.length} modèles disponibles</h2></div><p>Tarifs indicatifs : 500 à 2 500 FCFA.</p></div>
        <div className="cards-grid">{filteredCards.map(card => <article className="card-tile" key={card.id}><VisaCard card={card} selected={chosen.id === card.id} onSelect={setChosen} /><div className="tile-details"><div><span className="tile-category">MODÈLE {card.number} · {card.tier}</span><h3>{card.name}</h3><p>{card.desc}</p></div><strong>{money(card.price)}</strong></div><div className="card-actions"><button className="btn secondary small" onClick={() => setChosen(card)}>Détails</button><button className="btn primary small" onClick={() => buyCard(card)}>Commander <ArrowUpRight size={15} /></button></div></article>)}</div>
        <div className="selected-panel"><div className="selected-info"><span className="selected-label"><span className="dot" /> TA SÉLECTION</span><h3>{chosen.name}</h3><p>{chosen.desc}. Maquette graphique uniquement, non émise et non utilisable comme moyen de paiement.</p><strong>{money(chosen.price)}</strong></div><button className="btn primary" onClick={() => buyCard(chosen)}>Commander ce modèle <ArrowUpRight size={17} /></button></div>
      </section>
    </main>}

    {activeCategory && <main className="page-main"><section className="page-hero"><div className="eyebrow">BUSINESS CENTER · CATALOGUE</div><h1>{activeCategory.title}<br /><em>à découvrir.</em></h1><p>{activeCategory.description}</p></section><section className="section category-content"><div className="empty-gallery"><div className="empty-icon">{React.createElement(activeCategory.icon, { size: 34 })}</div><h2>Découvre nos offres disponibles</h2><p>Consulte notre boutique officielle pour voir les produits, les descriptions, les prix et les conditions d'achat à jour.</p><a className="btn primary" href={CHARIOW} target="_blank" rel="noreferrer">Accéder à la boutique <ArrowUpRight size={17} /></a><small>Les galeries de logos et de designs seront enrichies avec les visuels définitifs.</small></div></section></main>}

    <footer className="footer"><div className="footer-main"><a className="brand" href="#home" onClick={e => { e.preventDefault(); navigate('home'); }}><span className="brand-icon"><Crown size={22} /></span><span className="brand-name">BUSINESS CENTER<small>INTERNATIONAL</small></span></a><p>Apprends · Entreprends · Réussis</p><div className="footer-links"><button onClick={() => navigate('home')}>Accueil</button><button onClick={() => navigate('cards')}>Cartes Visa</button><a href={CHARIOW} target="_blank" rel="noreferrer">Boutique</a><a href={wa('Bonjour Business Center.')} target="_blank" rel="noreferrer">Contact</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Business Center International. Tous droits réservés.</span><span>Maquettes graphiques uniquement.</span></div></footer>

    <a className="whatsapp-fab" href={wa('Bonjour, je souhaite obtenir des informations sur Business Center International.')} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={22} /></a>
    <button type="button" className="chat-fab" onClick={() => setChatOpen(true)}><MessageCircle size={21} /><span>Besoin d'aide ?</span></button>
    {chatOpen && <div className="chat-box"><div className="chat-head"><div className="bot-avatar"><Crown size={19} /></div><div><strong>Assistant Business Center</strong><small>Assistant automatique · relais WhatsApp</small></div><button type="button" onClick={() => setChatOpen(false)} aria-label="Fermer"><X /></button></div><div className="chat-messages" aria-live="polite">{messages.map((m, i) => <div className={`bubble ${m.from}`} key={i}>{m.text}</div>)}</div><form className="chat-input" onSubmit={sendMessage}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Écris ton message..." aria-label="Ton message" /><button type="submit" disabled={!draft.trim()} aria-label="Envoyer"><Send size={17} /></button></form><a className="chat-whatsapp" href={wa('Bonjour, je souhaite parler à l’administration Business Center.')} target="_blank" rel="noreferrer">Parler à l'administration sur WhatsApp <ArrowUpRight size={15} /></a></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
