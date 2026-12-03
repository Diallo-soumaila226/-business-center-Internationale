
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search, ShoppingBag, ShoppingCart, Eye, RefreshCw,
  Package, X, AlertCircle, Store, ArrowLeft, Heart,
  SlidersHorizontal, Plus, Minus, Trash2, CheckCircle,
  Menu, Sparkles, ArrowRight, ShieldCheck, MessageCircle
} from 'lucide-react';

import { supabase } from '../lib/supabase.js';

const TABLE = 'bci_marketplace_products';
const WHATSAPP = '22655016018';

const money = (value) =>
  new Intl.NumberFormat('fr-FR').format(Number(value || 0)) + ' FCFA';

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export default function Boutique({
  onBack,
  onOpenProduct,
  onAddToCart,
  onCheckout
}) {
  // PRODUITS
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // RECHERCHE ET FILTRES
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [sort, setSort] = useState('recent');
  const [type, setType] = useState('all');

  // PANIER INTÉGRÉ
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  // FICHE PRODUIT
  const [selectedProduct, setSelectedProduct] = useState(null);

  // FAVORIS
  const [favorites, setFavorites] = useState([]);

  // INTERFACE
  const [notification, setNotification] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // ------------------------------------------------
  // CHARGEMENT DES PRODUITS SUPABASE
  // ------------------------------------------------

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: dbError } = await supabase
        .from(TABLE)
        .select(`
          id,
          seller_id,
          name,
          description,
          category,
          price,
          image_url,
          product_type,
          status,
          created_at,
          updated_at
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;

      setProducts(data || []);
    } catch (err) {
      console.error('BCI Boutique:', err);
      setError(
        err?.message ||
        'Impossible de charger les produits. Vérifie Supabase et les autorisations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Actualisation en temps réel
  useEffect(() => {
    const channel = supabase
      .channel('bci-general-store')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLE
        },
        () => loadProducts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadProducts]);

  // ------------------------------------------------
  // CATÉGORIES
  // ------------------------------------------------

  const categories = useMemo(() => {
    const values = [
      ...new Set(
        products.map(p => p.category).filter(Boolean)
      )
    ];

    return ['Toutes', ...values];
  }, [products]);

  // ------------------------------------------------
  // RECHERCHE ET TRI
  // ------------------------------------------------

  const filteredProducts = useMemo(() => {
    let result = products.filter(
      p => p.status === 'active'
    );

    if (category !== 'Toutes') {
      result = result.filter(
        p => normalize(p.category) === normalize(category)
      );
    }

    if (type !== 'all') {
      result = result.filter(
        p => p.product_type === type
      );
    }

    if (search.trim()) {
      const term = normalize(search);

      result = result.filter(p =>
        normalize(p.name).includes(term) ||
        normalize(p.description).includes(term) ||
        normalize(p.category).includes(term)
      );
    }

    if (sort === 'price-asc') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === 'price-desc') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (sort === 'recent') {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      );
    }

    return result;
  }, [products, category, type, search, sort]);

  // ------------------------------------------------
  // NOTIFICATIONS
  // ------------------------------------------------

  const notify = (message) => {
    setNotification(message);
  };

  // ------------------------------------------------
  // AJOUT AU PANIER
  // ------------------------------------------------

  const addToCart = (product) => {
    setCart(current => {
      const existing = current.find(
        item => item.product.id === product.id
      );

      if (existing) {
        return current.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        { product, quantity: 1 }
      ];
    });

    if (onAddToCart) {
      onAddToCart(product);
    }

    notify('Produit ajouté au panier !');
  };

  // ------------------------------------------------
  // MODIFIER QUANTITÉ
  // ------------------------------------------------

  const changeQuantity = (productId, amount) => {
    setCart(current =>
      current
        .map(item =>
          item.product.id === productId
            ? {
                ...item,
                quantity: item.quantity + amount
              }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  // ------------------------------------------------
  // SUPPRIMER DU PANIER
  // ------------------------------------------------

  const removeFromCart = (productId) => {
    setCart(current =>
      current.filter(
        item => item.product.id !== productId
      )
    );

    notify('Produit retiré du panier.');
  };

  // ------------------------------------------------
  // CALCUL DU PANIER
  // ------------------------------------------------

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.product.price) * item.quantity,
    0
  );

  // ------------------------------------------------
  // FAVORIS
  // ------------------------------------------------

  const toggleFavorite = (id) => {
    setFavorites(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  };

  // ------------------------------------------------
  // FICHE PRODUIT
  // ------------------------------------------------

  const openProduct = (product) => {
    setSelectedProduct(product);

    if (onOpenProduct) {
      onOpenProduct(product);
    }
  };

  // ------------------------------------------------
  // COMMANDE
  // ------------------------------------------------

  const checkout = async () => {
    if (!cart.length) {
      notify('Ton panier est vide.');
      return;
    }

    setCheckoutLoading(true);

    try {
      if (onCheckout) {
        await onCheckout(cart);
        return;
      }

      const lines = cart.map(item =>
        `${item.product.name} x ${item.quantity} = ${money(
          Number(item.product.price) * item.quantity
        )}`
      );

      const message = [
        'Bonjour Business Center International !',
        '',
        'Je souhaite commander les produits suivants :',
        '',
        ...lines,
        '',
        `TOTAL : ${money(cartTotal)}`,
        '',
        'Merci de me contacter pour finaliser ma commande.'
      ].join('\n');

      const url =
        `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // ------------------------------------------------
  // STYLES
  // ------------------------------------------------

  const css = `
    .bci-store {
      min-height:100vh;
      background:#070b14;
      color:#f8fafc;
      font-family:Arial,sans-serif;
      padding-bottom:50px;
    }

    .bci-container {
      width:100%;
      max-width:1250px;
      margin:auto;
      padding:0 16px;
    }

    .bci-header {
      background:#0d1628;
      border-bottom:1px solid #26364f;
      position:sticky;
      top:0;
      z-index:50;
    }

    .bci-header-inner {
      max-width:1250px;
      margin:auto;
      padding:14px 17px;
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
    }

    .bci-logo {
      color:#e8c75a;
      font-weight:900;
      font-size:19px;
      letter-spacing:1px;
    }

    .bci-button {
      border:1px solid #394b66;
      border-radius:10px;
      background:#17243a;
      color:#fff;
      padding:11px 14px;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:8px;
      cursor:pointer;
    }

    .bci-gold {
      background:linear-gradient(135deg,#f5df91,#c69a37);
      border:0;
      border-radius:10px;
      color:#111827;
      padding:12px 16px;
      font-weight:800;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:8px;
      cursor:pointer;
    }

    .bci-hero {
      margin:25px 0;
      padding:35px 25px;
      border:1px solid rgba(232,199,90,.35);
      border-radius:22px;
      background:
        radial-gradient(circle at 90% 10%,#30466b,transparent 42%),
        linear-gradient(135deg,#15223a,#0b1323);
    }

    .bci-hero h1 {
      font-size:clamp(28px,5vw,45px);
      font-weight:900;
      line-height:1.15;
      margin:15px 0;
    }

    .bci-muted {
      color:#aebdd2;
      line-height:1.65;
      font-size:14px;
    }

    .bci-tools {
      display:grid;
      grid-template-columns:minmax(180px,1fr) auto auto;
      gap:10px;
      margin:22px 0;
    }

    .bci-input,.bci-select {
      width:100%;
      padding:14px;
      background:#111d30;
      color:white;
      border:1px solid #33445f;
      border-radius:10px;
      outline:none;
    }

    .bci-categories {
      display:flex;
      gap:9px;
      overflow-x:auto;
      padding:5px 0 16px;
      margin-bottom:15px;
    }

    .bci-category {
      white-space:nowrap;
      border:1px solid #34445f;
      background:#111d30;
      color:#dbe5f2;
      padding:10px 15px;
      border-radius:25px;
      cursor:pointer;
    }

    .bci-category.active {
      background:#e8c75a;
      border-color:#e8c75a;
      color:#111827;
      font-weight:800;
    }

    .bci-grid {
      display:grid;
      grid-template-columns:repeat(auto-fill,minmax(min(100%,235px),1fr));
      gap:18px;
    }

    .bci-card {
      position:relative;
      background:linear-gradient(150deg,#152137,#0d1728);
      border:1px solid #2c3e59;
      border-radius:16px;
      overflow:hidden;
      min-width:0;
      transition:transform .2s,border-color .2s;
    }

    .bci-card:hover {
      transform:translateY(-4px);
      border-color:#c9a743;
    }

    .bci-image {
      height:195px;
      width:100%;
      display:block;
      object-fit:cover;
      background:#1c2a40;
    }

    .bci-placeholder {
      height:195px;
      display:flex;
      justify-content:center;
      align-items:center;
      background:linear-gradient(135deg,#1d304c,#111b2d);
      color:#e8c75a;
    }

    .bci-card-body {
      padding:15px;
    }

    .bci-tag {
      display:inline-block;
      color:#e8c75a;
      background:rgba(232,199,90,.12);
      padding:6px 10px;
      border-radius:20px;
      font-size:11px;
    }

    .bci-price {
      color:#f0d476;
      font-weight:900;
      font-size:21px;
      margin:13px 0;
    }

    .bci-product-name {
      font-size:17px;
      line-height:1.4;
      overflow-wrap:anywhere;
    }

    .bci-actions {
      display:flex;
      gap:8px;
      margin-top:13px;
    }

    .bci-actions button {
      flex:1;
      min-width:0;
    }

    .bci-favorite {
      position:absolute;
      top:12px;
      right:12px;
      border:0;
      border-radius:50%;
      width:38px;
      height:38px;
      background:rgba(5,10,20,.85);
      color:white;
      cursor:pointer;
    }

    .bci-empty {
      padding:50px 20px;
      text-align:center;
      background:#111d30;
      border:1px solid #2c3e59;
      border-radius:18px;
    }

    .bci-error {
      background:#451f2b;
      color:#fecaca;
      border:1px solid #9e4257;
      padding:15px;
      border-radius:12px;
      margin:15px 0;
      overflow-wrap:anywhere;
    }

    .bci-overlay {
      position:fixed;
      inset:0;
      z-index:200;
      background:rgba(0,0,0,.8);
      display:flex;
      justify-content:center;
      align-items:center;
      padding:15px;
    }

    .bci-modal {
      background:#111d30;
      border:1px solid #40516c;
      border-radius:18px;
      padding:20px;
      width:100%;
      max-width:560px;
      max-height:90vh;
      overflow-y:auto;
    }

    .bci-drawer {
      position:fixed;
      z-index:210;
      right:0;
      top:0;
      height:100vh;
      width:min(440px,100%);
      background:#0e192b;
      border-left:1px solid #34445f;
      padding:20px;
      overflow-y:auto;
      box-shadow:-15px 0 50px rgba(0,0,0,.4);
    }

    .bci-cart-item {
      display:flex;
      gap:12px;
      padding:13px 0;
      border-bottom:1px solid #2b3b54;
    }

    .bci-cart-image {
      width:65px;
      height:65px;
      object-fit:cover;
      border-radius:9px;
      background:#24334b;
      flex-shrink:0;
    }

    .bci-notice {
      position:fixed;
      z-index:300;
      bottom:20px;
      left:50%;
      transform:translateX(-50%);
      background:#173b30;
      color:#d1fae5;
      border:1px solid #267456;
      border-radius:12px;
      padding:13px 18px;
      box-shadow:0 8px 30px #0007;
      max-width:90%;
    }

    @media(max-width:700px) {
      .bci-tools {
        grid-template-columns:1fr;
      }

      .bci-hero {
        padding:25px 18px;
      }

      .bci-header-inner {
        flex-wrap:wrap;
      }
    }
  `;

  // ------------------------------------------------
  // INTERFACE
  // ------------------------------------------------

  return (
    <div className="bci-store">
      <style>{css}</style>

      {/* NAVIGATION */}

      <header className="bci-header">
        <div className="bci-header-inner">

          <div className="bci-logo">
            <Store
              size={22}
              style={{ display:'inline', verticalAlign:'middle', marginRight:7 }}
            />
            BCI MARKETPLACE
          </div>

          <div style={{display:'flex',gap:9,alignItems:'center'}}>
            {onBack && (
              <button className="bci-button" onClick={onBack}>
                <ArrowLeft size={17}/>
                Retour
              </button>
            )}

            <button
              className="bci-button"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingCart size={19}/>
              Panier ({cartCount})
            </button>
          </div>

        </div>
      </header>

      <div className="bci-container">

        {/* BANNIÈRE */}

        <section className="bci-hero">
          <Sparkles size={32} color="#e8c75a"/>

          <h1>
            Découvrez la boutique<br/>
            <span style={{color:'#e8c75a'}}>
              Business Center International
            </span>
          </h1>

          <p className="bci-muted">
            Une marketplace pour découvrir les produits numériques,
            formations, créations et solutions proposés par le fondateur
            et les vendeurs de notre communauté.
          </p>

          <div style={{
            display:'flex',
            gap:25,
            flexWrap:'wrap',
            marginTop:22
          }}>
            <div>
              <strong style={{fontSize:24,color:'#e8c75a'}}>
                {products.length}
              </strong>
              <div className="bci-muted">Produits actifs</div>
            </div>

            <div>
              <strong style={{fontSize:24,color:'#e8c75a'}}>
                {categories.length - 1}
              </strong>
              <div className="bci-muted">Catégories</div>
            </div>

            <div>
              <strong style={{fontSize:24,color:'#e8c75a'}}>
                {favorites.length}
              </strong>
              <div className="bci-muted">Favoris</div>
            </div>
          </div>
        </section>

        {/* RECHERCHE */}

        <div className="bci-tools">
          <div style={{position:'relative'}}>
            <Search
              size={19}
              color="#9baec7"
              style={{
                position:'absolute',
                top:14,
                left:13
              }}
            />

            <input
              className="bci-input"
              style={{paddingLeft:42}}
              placeholder="Rechercher un produit, une formation..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="bci-select"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="recent">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>

          <select
            className="bci-select"
            value={type}
            onChange={e => setType(e.target.value)}
          >
            <option value="all">Tous les types</option>
            <option value="digital">Numériques</option>
            <option value="physical">Physiques</option>
          </select>
        </div>

        {/* CATÉGORIES */}

        <div className="bci-categories">
          {categories.map(item => (
            <button
              key={item}
              className={`bci-category ${category === item ? 'active' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ERREUR */}

        {error && (
          <div className="bci-error">
            <AlertCircle size={19}/>
            <p>{error}</p>
            <button className="bci-button" onClick={loadProducts}>
              <RefreshCw size={16}/>
              Réessayer
            </button>
          </div>
        )}

        {/* TITRE */}

        <div style={{
          display:'flex',
          justifyContent:'space-between',
          alignItems:'center',
          flexWrap:'wrap',
          gap:12,
          margin:'20px 0'
        }}>
          <h2 style={{fontSize:23}}>
            <ShoppingBag
              size={22}
              color="#e8c75a"
              style={{display:'inline',verticalAlign:'middle',marginRight:8}}
            />
            Explorer les produits
          </h2>

          <button
            className="bci-button"
            onClick={loadProducts}
            disabled={loading}
          >
            <RefreshCw size={16}/>
            Actualiser
          </button>
        </div>

        {/* CHARGEMENT */}

        {loading && (
          <div className="bci-empty">
            <RefreshCw size={35} color="#e8c75a"/>
            <p>Chargement de la boutique...</p>
          </div>
        )}

        {/* GRILLE PRODUITS */}

        {!loading && filteredProducts.length > 0 && (
          <div className="bci-grid">

            {filteredProducts.map(product => (
              <article className="bci-card" key={product.id}>

                <button
                  className="bci-favorite"
                  aria-label="Ajouter aux favoris"
                  onClick={() => toggleFavorite(product.id)}
                >
                  <Heart
                    size={19}
                    fill={favorites.includes(product.id) ? '#ef4444' : 'none'}
                    color={favorites.includes(product.id) ? '#ef4444' : '#fff'}
                  />
                </button>

                {product.image_url ? (
                  <img
                    className="bci-image"
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="bci-placeholder">
                    <Package size={55}/>
                  </div>
                )}

                <div className="bci-card-body">

                  <span className="bci-tag">
                    {product.category}
                  </span>

                  <h3 className="bci-product-name">
                    {product.name}
                  </h3>

                  <p className="bci-muted">
                    {product.description
                      ? product.description.slice(0,100) +
                        (product.description.length > 100 ? '...' : '')
                      : 'Découvrez ce produit dans la boutique BCI.'}
                  </p>

                  <div className="bci-price">
                    {money(product.price)}
                  </div>

                  <div className="bci-muted">
                    {product.product_type === 'digital'
                      ? 'Produit numérique'
                      : 'Produit physique'}
                  </div>

                  <div className="bci-actions">

                    <button
                      className="bci-button"
                      onClick={() => openProduct(product)}
                    >
                      <Eye size={16}/>
                      Détails
                    </button>

                    <button
                      className="bci-gold"
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingCart size={16}/>
                      Ajouter
                    </button>

                  </div>
                </div>
              </article>
            ))}

          </div>
        )}

        {/* BOUTIQUE VIDE */}

        {!loading && filteredProducts.length === 0 && (
          <div className="bci-empty">
            <Package size={50} color="#e8c75a"/>

            <h3>
              {products.length === 0
                ? 'Bienvenue dans la boutique BCI'
                : 'Aucun produit trouvé'}
            </h3>

            <p className="bci-muted">
              {products.length === 0
                ? 'Les produits actifs apparaîtront ici dès leur publication.'
                : 'Essaie une autre recherche ou catégorie.'}
            </p>

            <button
              className="bci-gold"
              onClick={() => {
                setSearch('');
                setCategory('Toutes');
                setType('all');
              }}
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}

        {/* BAS DE PAGE */}

        <footer style={{
          marginTop:55,
          padding:'25px 10px',
          borderTop:'1px solid #293b56',
          textAlign:'center'
        }}>
          <div className="bci-logo">
            BUSINESS CENTER INTERNATIONAL
          </div>

          <p className="bci-muted">
            Votre marketplace de produits et solutions numériques.
          </p>

          <p className="bci-muted">
            © {new Date().getFullYear()} BCI. Tous droits réservés.
          </p>
        </footer>

      </div>

      {/* NOTIFICATION */}

      {notification && (
        <div className="bci-notice">
          <CheckCircle
            size={17}
            style={{display:'inline',verticalAlign:'middle',marginRight:7}}
          />
          {notification}
          <button
            onClick={() => setNotification('')}
            style={{
              marginLeft:10,
              background:'transparent',
              border:0,
              color:'white',
              cursor:'pointer'
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* FICHE PRODUIT */}

      {selectedProduct && (
        <div
          className="bci-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bci-modal"
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              display:'flex',
              justifyContent:'space-between',
              alignItems:'center'
            }}>
              <h2>Détails du produit</h2>

              <button
                className="bci-button"
                onClick={() => setSelectedProduct(null)}
              >
                <X size={19}/>
              </button>
            </div>

            {selectedProduct.image_url && (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                style={{
                  width:'100%',
                  maxHeight:260,
                  objectFit:'cover',
                  borderRadius:12
                }}
              />
            )}

            <span className="bci-tag">
              {selectedProduct.category}
            </span>

            <h2 style={{color:'#e8c75a'}}>
              {selectedProduct.name}
            </h2>

            <p className="bci-muted">
              {selectedProduct.description ||
                'Aucune description disponible.'}
            </p>

            <p className="bci-muted">
              Type : {selectedProduct.product_type}
            </p>

            <div className="bci-price">
              {money(selectedProduct.price)}
            </div>

            <button
              className="bci-gold"
              style={{width:'100%'}}
              onClick={() => {
                addToCart(selectedProduct);
                setSelectedProduct(null);
              }}
            >
              <ShoppingCart size={18}/>
              Ajouter au panier
            </button>
          </div>
        </div>
      )}

      {/* PANIER COMPLET */}

      {cartOpen && (
        <div className="bci-overlay" onClick={() => setCartOpen(false)}>
          <aside
            className="bci-drawer"
            onClick={e => e.stopPropagation()}
          >

            <div style={{
              display:'flex',
              justifyContent:'space-between',
              alignItems:'center',
              marginBottom:20
            }}>
              <h2>
                <ShoppingCart
                  size={22}
                  color="#e8c75a"
                  style={{display:'inline',verticalAlign:'middle',marginRight:8}}
                />
                Mon panier
              </h2>

              <button
                className="bci-button"
                onClick={() => setCartOpen(false)}
              >
                <X size={19}/>
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="bci-empty">
                <ShoppingBag size={45} color="#e8c75a"/>
                <h3>Ton panier est vide</h3>
                <p className="bci-muted">
                  Ajoute des produits pour commencer ta commande.
                </p>
                <button
                  className="bci-gold"
                  onClick={() => setCartOpen(false)}
                >
                  Découvrir la boutique
                </button>
              </div>
            ) : (
              <>
                {cart.map(item => (
                  <div
                    className="bci-cart-item"
                    key={item.product.id}
                  >

                    {item.product.image_url ? (
                      <img
                        className="bci-cart-image"
                        src={item.product.image_url}
                        alt={item.product.name}
                      />
                    ) : (
                      <div className="bci-cart-image" style={{
                        display:'flex',
                        alignItems:'center',
                        justifyContent:'center'
                      }}>
                        <Package color="#e8c75a"/>
                      </div>
                    )}

                    <div style={{flex:1,minWidth:0}}>
                      <strong>{item.product.name}</strong>

                      <div style={{color:'#e8c75a',margin:'6px 0'}}>
                        {money(item.product.price)}
                      </div>

                      <div style={{
                        display:'flex',
                        alignItems:'center',
                        gap:9,
                        marginTop:8
                      }}>
                        <button
                          className="bci-button"
                          onClick={() => changeQuantity(item.product.id,-1)}
                        >
                          <Minus size={14}/>
                        </button>

                        <strong>{item.quantity}</strong>

                        <button
                          className="bci-button"
                          onClick={() => changeQuantity(item.product.id,1)}
                        >
                          <Plus size={14}/>
                        </button>

                        <button
                          className="bci-button"
                          onClick={() => removeFromCart(item.product.id)}
                        >
                          <Trash2 size={15}/>
                        </button>
                      </div>
                    </div>

                  </div>
                ))}

                <div style={{
                  marginTop:25,
                  borderTop:'1px solid #34445f',
                  paddingTop:20
                }}>
                  <div style={{
                    display:'flex',
                    justifyContent:'space-between',
                    fontSize:19,
                    marginBottom:18
                  }}>
                    <strong>Total</strong>

                    <strong style={{color:'#e8c75a'}}>
                      {money(cartTotal)}
                    </strong>
                  </div>

                  <button
                    className="bci-gold"
                    style={{width:'100%'}}
                    disabled={checkoutLoading}
                    onClick={checkout}
                  >
                    <MessageCircle size={18}/>
                    {checkoutLoading
                      ? 'Préparation...'
                      : 'Commander'}
                  </button>

                  <p className="bci-muted" style={{fontSize:12}}>
                    La commande sera transmise à BCI sur WhatsApp
                    pour confirmation.
                  </p>

                  <button
                    className="bci-button"
                    style={{width:'100%',marginTop:10}}
                    onClick={() => setCart([])}
                  >
                    Vider le panier
                  </button>
                </div>
              </>
            )}

          </aside>
        </div>
      )}

    </div>
  );
}
