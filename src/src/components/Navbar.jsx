
import React from 'react';
import { Menu, X, ShoppingBag, User, Store, ShieldCheck } from 'lucide-react';

export default function Navbar({ onNavigate, mobileMenu, setMobileMenu }) {
  return (
    <header className="nav">
      <a className="brand" href="#home" onClick={() => onNavigate('home')}>
        <span className="brand-icon">BCI</span>
        <span>
          BUSINESS CENTER INTERNATIONAL
          <small>INTERNATIONAL MARKETPLACE</small>
        </span>
      </a>

      <nav className={mobileMenu ? 'open' : ''}>
        <a href="#home" onClick={() => onNavigate('home')}>Accueil</a>
        <a href="#catalog" onClick={() => onNavigate('catalog')}>Catalogue</a>
        <button onClick={() => onNavigate('client')}>
          <ShoppingBag size={15}/> Client
        </button>
        <button onClick={() => onNavigate('vendeur')}>
          <Store size={15}/> Vendeur
        </button>
        <button onClick={() => onNavigate('connexion')}>
          <User size={15}/> Connexion
        </button>
      </nav>

      <button
        className="menu-btn"
        onClick={() => setMobileMenu(!mobileMenu)}
        aria-label="Ouvrir le menu"
      >
        {mobileMenu ? <X/> : <Menu/>}
      </button>
    </header>
  );
}
