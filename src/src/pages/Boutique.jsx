
import React, { useEffect, useMemo, useState } from 'react';

import {
  Search,
  ShoppingBag,
  ShoppingCart,
  Eye,
  RefreshCw,
  Package,
  X,
  AlertCircle,
  Store,
  Filter,
  ArrowLeft,
  Plus,
  Minus
} from 'lucide-react';

import { supabase } from '../lib/supabase.js';

const TABLE = 'bci_marketplace_products';

const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-FR').format(Number(price || 0)) + ' FCFA';
};

export default function Boutique({
  products: initialProducts,
  onOpenProduct,
  onAddToCart,
  onBack
}) {
  const [products, setProducts] = useState(initialProducts || []);
  const [loading, setLoading] = useState(!initialProducts);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sort, setSort] = useState('recent');
  const [addingId, setAddingId] = useState(null);

  // --------------------------------------------------
  // CHARGEMENT DES PRODUITS DE TOUS LES VENDEURS
  // --------------------------------------------------

  const loadProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: supabaseError } = await supabase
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
          created_at
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (supabaseError) {
        throw supabaseError;
      }

      setProducts(data || []);
    } catch (err) {
      console.error('Erreur chargement boutique :', err);

      setError(
        err?.message ||
        'Impossible de charger les produits. Vérifiez la connexion à Supabase.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialProducts !== undefined) {
      setProducts(initialProducts || []);
      setLoading(false);
      return;
    }

    loadProducts();
  }, [initialProducts]);

  // --------------------------------------------------
  // MISE À JOUR AUTOMATIQUE DES PRODUITS
  // --------------------------------------------------

  useEffect(() => {
    const channel = supabase
      .channel('bci-boutique-products')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLE
        },
        () => {
          if (initialProducts === undefined) {
            loadProducts();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialProducts]);

  // --------------------------------------------------
  // CATÉGORIES DISPONIBLES
  // --------------------------------------------------

  const categories = useMemo(() => {
    const values = products
      .map((product) => product.category)
      .filter(Boolean);

    return ['Toutes', ...new Set(values)];
  }, [products]);

  // --------------------------------------------------
  // RECHERCHE ET FILTRES
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    let result = products.filter(
      (product) => product.status === 'active'
    );

    if (category !== 'Toutes') {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (search.trim()) {
      const term = search.toLowerCase().trim();

      result = result.filter((product) => {
        return (
          String(product.name || '').toLowerCase().includes(term) ||
          String(product.description || '').toLowerCase().includes(term) ||
          String(product.category || '').toLowerCase().includes(term)
        );
      });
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
  }, [products, category, search, sort]);

  // --------------------------------------------------
  // AJOUT AU PANIER
  // --------------------------------------------------

  const handleAddToCart = async (product) => {
    if (!onAddToCart) {
      setSelectedProduct(product);
      return;
    }

    try {
      setAddingId(product.id);

      await onAddToCart(product);

    } catch (err) {
      console.error('Erreur ajout panier :', err);
      setError("Impossible d'ajouter ce produit au panier.");
    } finally {
      setAddingId(null);
    }
  };

  // --------------------------------------------------
  // OUVRIR UN PRODUIT
  // --------------------------------------------------

  const handleOpenProduct = (product) => {
    if (onOpenProduct) {
      onOpenProduct(product);
    } else {
      setSelectedProduct(product);
    }
  };

  // --------------------------------------------------
  // STYLES
  // --------------------------------------------------

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#080d19',
      color: '#f8fafc',
      padding: '24px 16px 60px',
      fontFamily: 'Arial, sans-serif'
    },
    container: {
      width: '100%',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    hero: {
      background: 'linear-gradient(135deg, #111c32, #172b4d)',
      border: '1px solid rgba(212,175,55,0.35)',
      borderRadius: '20px',
      padding: '30px 22px',
      marginBottom: '25px'
    },
    gold: {
      color: '#e8c75a'
    },
    title: {
      fontSize: 'clamp(25px, 5vw, 38px)',
      fontWeight: '800',
      margin: '12px 0'
    },
    subtitle: {
      color: '#cbd5e1',
      lineHeight: '1.6',
      fontSize: '14px'
    },
    searchRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      marginBottom: '20px'
    },
    input: {
      flex: '1 1 220px',
      minWidth: '0',
      padding: '14px',
      borderRadius: '10px',
      border: '1px solid #334155',
      background: '#111827',
      color: '#fff',
      outline: 'none'
    },
    select: {
      flex: '0 1 180px',
      padding: '14px',
      borderRadius: '10px',
      border: '1px solid #334155',
      background: '#111827',
      color: '#fff'
    },
    button: {
      padding: '11px 15px',
      borderRadius: '9px',
      border: '1px solid #475569',
      background: '#172033',
      color: '#fff',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    goldButton: {
      padding: '12px 15px',
      borderRadius: '9px',
      border: 'none',
      background: 'linear-gradient(135deg, #f0d477, #bd9130)',
      color: '#111827',
      fontWeight: '800',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 230px), 1fr))',
      gap: '18px'
    },
    card: {
      background: '#111827',
      border: '1px solid #26354c',
      borderRadius: '15px',
      overflow: 'hidden',
      minWidth: '0'
    },
    image: {
      width: '100%',
      height: '190px',
      objectFit: 'cover',
      display: 'block',
      background: '#1e293b'
    },
    imagePlaceholder: {
      width: '100%',
      height: '190px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg,#172033,#26354c)',
      color: '#d4af37'
    },
    cardBody: {
      padding: '15px'
    },
    productName: {
      fontSize: '17px',
      fontWeight: '700',
      margin: '8px 0',
      overflowWrap: 'anywhere'
    },
    category: {
      display: 'inline-block',
      padding: '5px 9px',
      borderRadius: '20px',
      background: 'rgba(212,175,55,0.12)',
      color: '#e8c75a',
      fontSize: '11px'
    },
    price: {
      color: '#e8c75a',
      fontSize: '19px',
      fontWeight: '800',
      margin: '12px 0'
    },
    description: {
      color: '#aab7ca',
      fontSize: '13px',
      lineHeight: '1.5',
      minHeight: '40px'
    },
    actions: {
      display: 'flex',
      gap: '8px',
      marginTop: '14px'
    },
    empty: {
      textAlign: 'center',
      padding: '50px 15px',
      background: '#111827',
      borderRadius: '15px',
      border: '1px solid #26354c'
    },
    modalOverlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '15px'
    },
    modal: {
      background: '#111827',
      border: '1px solid #475569',
      borderRadius: '18px',
      width: '100%',
      maxWidth: '520px',
      maxHeight: '90vh',
      overflowY: 'auto',
      padding: '20px'
    },
    error: {
      background: 'rgba(127,29,29,0.25)',
      border: '1px solid #991b1b',
      color: '#fecaca',
      borderRadius: '10px',
      padding: '13px',
      marginBottom: '18px',
      overflowWrap: 'anywhere'
    }
  };

  // --------------------------------------------------
  // AFFICHAGE
  // --------------------------------------------------

  return (
    <main style={styles.page}>
      <div style={styles.container}>

        {onBack && (
          <button
            style={styles.button}
            onClick={onBack}
          >
            <ArrowLeft size={17} />
            Retour
          </button>
        )}

        {/* BANNIÈRE DE LA BOUTIQUE */}

        <section style={styles.hero}>
          <div style={styles.gold}>
            <Store size={32} />
          </div>

          <h1 style={styles.title}>
            BOUTIQUE GÉNÉRALE BCI
          </h1>

          <p style={styles.subtitle}>
            Découvrez les produits de Business Center International
            et ceux de notre communauté de vendeurs.
            Formations, produits numériques, créations et solutions
            pour entrepreneurs.
          </p>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            marginTop: '20px'
          }}>
            <div>
              <strong style={styles.gold}>
                {products.filter(p => p.status === 'active').length}
              </strong>
              <div style={styles.subtitle}>Produits disponibles</div>
            </div>

            <div>
              <strong style={styles.gold}>
                {categories.length - 1}
              </strong>
              <div style={styles.subtitle}>Catégories</div>
            </div>
          </div>
        </section>

        {/* MESSAGE D'ERREUR */}

        {error && (
          <div style={styles.error}>
            <div style={{
              display: 'flex',
              gap: '9px',
              alignItems: 'center'
            }}>
              <AlertCircle size={20} />
              <strong>Problème de chargement</strong>
            </div>

            <p>{error}</p>

            <button
              style={styles.button}
              onClick={loadProducts}
            >
              <RefreshCw size={16} />
              Réessayer
            </button>
          </div>
        )}

        {/* RECHERCHE ET FILTRES */}

        <section style={styles.searchRow}>
          <div style={{
            position: 'relative',
            flex: '1 1 220px'
          }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '12px',
                top: '14px',
                color: '#94a3b8'
              }}
            />

            <input
              style={{
                ...styles.input,
                width: '100%',
                boxSizing: 'border-box',
                paddingLeft: '40px'
              }}
              type="search"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            style={styles.select}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            style={styles.select}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="recent">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>

          <button
            style={styles.button}
            onClick={loadProducts}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Actualiser
          </button>
        </section>

        {/* TITRE DES PRODUITS */}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '18px'
        }}>
          <h2 style={{ fontSize: '21px', margin: 0 }}>
            <ShoppingBag
              size={21}
              style={{
                display: 'inline',
                verticalAlign: 'middle',
                marginRight: '8px',
                color: '#e8c75a'
              }}
            />
            Tous les produits
          </h2>

          <span style={{
            color: '#94a3b8',
            fontSize: '13px'
          }}>
            {filteredProducts.length} résultat(s)
          </span>
        </div>

        {/* CHARGEMENT */}

        {loading && (
          <div style={styles.empty}>
            <RefreshCw
              size={35}
              color="#e8c75a"
              style={{ animation: 'bci-spin 1s linear infinite' }}
            />

            <p>Chargement des produits...</p>
          </div>
        )}

        {/* LISTE DES PRODUITS */}

        {!loading && filteredProducts.length > 0 && (
          <section style={styles.grid}>
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                style={styles.card}
              >

                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    style={styles.image}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div style={styles.imagePlaceholder}>
                    <Package size={55} />
                  </div>
                )}

                <div style={styles.cardBody}>
                  <span style={styles.category}>
                    {product.category}
                  </span>

                  <h3 style={styles.productName}>
                    {product.name}
                  </h3>

                  <p style={styles.description}>
                    {product.description
                      ? product.description
                      : 'Découvrez ce produit dans la boutique BCI.'}
                  </p>

                  <div style={styles.price}>
                    {formatPrice(product.price)}
                  </div>

                  <div style={{
                    fontSize: '11px',
                    color: '#94a3b8'
                  }}>
                    {product.product_type === 'digital'
                      ? 'Produit numérique'
                      : 'Produit physique'}
                  </div>

                  <div style={styles.actions}>
                    <button
                      style={{
                        ...styles.button,
                        flex: 1
                      }}
                      onClick={() => handleOpenProduct(product)}
                    >
                      <Eye size={16} />
                      Détails
                    </button>

                    <button
                      style={{
                        ...styles.goldButton,
                        flex: 1,
                        opacity: addingId === product.id ? 0.6 : 1
                      }}
                      disabled={addingId === product.id}
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart size={16} />
                      {addingId === product.id
                        ? 'Ajout...'
                        : 'Ajouter'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* AUCUN PRODUIT */}

        {!loading && filteredProducts.length === 0 && (
          <div style={styles.empty}>
            <Package
              size={50}
              color="#e8c75a"
            />

            <h3>
              {products.length === 0
                ? 'La boutique se prépare'
                : 'Aucun produit trouvé'}
            </h3>

            <p style={styles.subtitle}>
              {products.length === 0
                ? 'Les produits validés apparaîtront ici dès leur publication.'
                : 'Essayez une autre recherche ou une autre catégorie.'}
            </p>

            {(search || category !== 'Toutes') && (
              <button
                style={styles.goldButton}
                onClick={() => {
                  setSearch('');
                  setCategory('Toutes');
                }}
              >
                Effacer les filtres
              </button>
            )}

            <button
              style={{
                ...styles.button,
                marginTop: '12px'
              }}
              onClick={loadProducts}
            >
              <RefreshCw size={16} />
              Actualiser
            </button>
          </div>
        )}

        {/* FICHE DÉTAILLÉE DU PRODUIT */}

        {selectedProduct && (
          <div
            style={styles.modalOverlay}
            onClick={() => setSelectedProduct(null)}
          >
            <div
              style={styles.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px'
              }}>
                <h2 style={{ margin: 0, fontSize: '20px' }}>
                  Détails du produit
                </h2>

                <button
                  style={styles.button}
                  onClick={() => setSelectedProduct(null)}
                >
                  <X size={19} />
                </button>
              </div>

              {selectedProduct.image_url && (
                <img
                  src={selectedProduct.image_url}
                  alt={selectedProduct.name}
                  style={{
                    width: '100%',
                    maxHeight: '260px',
                    objectFit: 'cover',
                    borderRadius: '12px'
                  }}
                />
              )}

              <h2 style={styles.gold}>
                {selectedProduct.name}
              </h2>

              <p style={styles.subtitle}>
                {selectedProduct.description ||
                  'Aucune description disponible.'}
              </p>

              <p>
                Catégorie : {selectedProduct.category}
              </p>

              <p>
                Type : {selectedProduct.product_type}
              </p>

              <div style={styles.price}>
                {formatPrice(selectedProduct.price)}
              </div>

              <button
                style={{
                  ...styles.goldButton,
                  width: '100%'
                }}
                onClick={() => {
                  const product = selectedProduct;
                  setSelectedProduct(null);
                  handleAddToCart(product);
                }}
              >
                <ShoppingCart size={18} />
                Ajouter au panier
              </button>

              <button
                style={{
                  ...styles.button,
                  width: '100%',
                  marginTop: '10px'
                }}
                onClick={() => setSelectedProduct(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes bci-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        * {
          box-sizing: border-box;
        }

        button:disabled {
          cursor: not-allowed;
        }
      `}</style>
    </main>
  );
}
