
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ShoppingCart,
  Search,
  Package,
  RefreshCw,
  Eye,
  ShoppingBag,
  Filter,
  AlertCircle,
  Tag,
  ArrowUpRight,
  X
} from 'lucide-react';

import { supabase } from '../lib/supabase.js';

const CATEGORIES = [
  { id: 'all', label: 'Tous les produits' },
  { id: 'formations', label: 'Formations' },
  { id: 'ebooks', label: 'E-books et PDF' },
  { id: 'licences', label: 'Licences' },
  { id: 'logos', label: 'Logos' },
  { id: 'designs', label: 'Designs' },
  { id: 'autres', label: 'Autres produits' }
];

const formatPrice = (price) => {
  const value = Number(price || 0);

  return `${value.toLocaleString('fr-FR')} FCFA`;
};

function getCategoryLabel(category) {
  const normalized = String(category || '').toLowerCase();

  const found = CATEGORIES.find(item => item.id === normalized);

  return found ? found.label : category || 'Autres produits';
}

function ProductPlaceholder() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: 190,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 10,
        color: '#d8b45a',
        background: 'linear-gradient(135deg, #172033, #090d17)'
      }}
    >
      <Package size={45} />
      <span style={{ fontSize: 12 }}>BCI MARKETPLACE</span>
    </div>
  );
}

function ProductCard({
  product,
  onOpenProduct,
  onAddToCart
}) {
  const [imageError, setImageError] = useState(false);
  const [adding, setAdding] = useState(false);

  const imageUrl = product.image_url || product.image || '';

  const name = product.name || product.title || 'Produit sans nom';

  const price = Number(product.price || product.prix || 0);

  function handleAdd() {
    if (adding) return;

    setAdding(true);

    try {
      onAddToCart?.(product);
    } finally {
      setTimeout(() => setAdding(false), 500);
    }
  }

  return (
    <article
      style={{
        background: '#111827',
        border: '1px solid rgba(213,169,67,0.22)',
        borderRadius: 16,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        boxShadow: '0 8px 25px rgba(0,0,0,0.16)'
      }}
    >
      <div
        style={{
          height: 190,
          position: 'relative',
          overflow: 'hidden',
          background: '#0b1220'
        }}
      >
        {imageUrl && !imageError ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setImageError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : (
          <ProductPlaceholder />
        )}

        <span
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            padding: '6px 10px',
            borderRadius: 20,
            background: '#d5a943',
            color: '#111827',
            fontSize: 11,
            fontWeight: 800
          }}
        >
          {getCategoryLabel(product.category)}
        </span>
      </div>

      <div
        style={{
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          flex: 1
        }}
      >
        <h3
          style={{
            color: '#fff',
            fontSize: 17,
            margin: 0,
            lineHeight: 1.4
          }}
        >
          {name}
        </h3>

        <p
          style={{
            color: '#aab3c3',
            fontSize: 13,
            lineHeight: 1.6,
            margin: 0,
            minHeight: 40,
            overflowWrap: 'anywhere'
          }}
        >
          {product.description
            ? product.description.length > 105
              ? `${product.description.slice(0, 105)}...`
              : product.description
            : 'Découvrez ce produit sur Business Center International.'}
        </p>

        <div
          style={{
            color: '#e5bd59',
            fontSize: 19,
            fontWeight: 800,
            marginTop: 5
          }}
        >
          {formatPrice(price)}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            marginTop: 'auto'
          }}
        >
          <button
            type="button"
            onClick={() => onOpenProduct?.(product)}
            style={{
              border: '1px solid #d5a943',
              color: '#e5bd59',
              background: 'transparent',
              borderRadius: 9,
              padding: '11px 7px',
              fontWeight: 700,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              cursor: 'pointer'
            }}
          >
            <Eye size={15} />
            Détails
          </button>

          <button
            type="button"
            onClick={handleAdd}
            disabled={adding}
            style={{
              border: 'none',
              color: '#101522',
              background: '#d5a943',
              borderRadius: 9,
              padding: '11px 7px',
              fontWeight: 800,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              cursor: 'pointer',
              opacity: adding ? 0.7 : 1
            }}
          >
            <ShoppingCart size={15} />
            {adding ? 'Ajouté' : 'Ajouter'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Boutique({
  onOpenProduct,
  onAddToCart,
  initialCategory
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || 'all'
  );
  const [sortOrder, setSortOrder] = useState('recent');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  // RÉCUPÉRER LES PRODUITS ACTIFS DE SUPABASE
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error: queryError } = await supabase
        .from('bci_marketplace_products')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (queryError) {
        throw queryError;
      }

      setProducts(data || []);
    } catch (err) {
      console.error('Erreur chargement boutique :', err);

      setError(
        err.message ||
        'Impossible de charger les produits pour le moment.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // FILTRER ET RECHERCHER LES PRODUITS
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== 'all') {
      if (selectedCategory === 'autres') {
        result = result.filter(product => {
          const category = String(product.category || '').toLowerCase();

          return !CATEGORIES.some(
            item => item.id !== 'all' &&
              item.id !== 'autres' &&
              item.id === category
          );
        });
      } else {
        result = result.filter(product =>
          String(product.category || '').toLowerCase() ===
          selectedCategory.toLowerCase()
        );
      }
    }

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter(product => {
        const searchableText = [
          product.name,
          product.description,
          product.category,
          product.product_type
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(searchValue);
      });
    }

    if (sortOrder === 'price-asc') {
      result.sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    }

    if (sortOrder === 'price-desc') {
      result.sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    }

    if (sortOrder === 'recent') {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      );
    }

    return result;
  }, [products, selectedCategory, search, sortOrder]);

  const categoryCounts = useMemo(() => {
    const counts = {};

    products.forEach(product => {
      const key = String(product.category || 'autres').toLowerCase();

      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [products]);

  return (
    <section
      style={{
        width: '100%',
        color: '#fff',
        paddingBottom: 40
      }}
    >
      {/* EN-TÊTE DE LA BOUTIQUE */}
      <div
        style={{
          padding: '28px 20px',
          marginBottom: 25,
          borderRadius: 18,
          background:
            'radial-gradient(circle at top right, #4b3b1a, transparent 45%), linear-gradient(135deg, #111827, #080d18)',
          border: '1px solid rgba(213,169,67,0.3)'
        }}
      >
        <span
          style={{
            color: '#e5bd59',
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2
          }}
        >
          BCI INTERNATIONAL MARKETPLACE
        </span>

        <h1
          style={{
            fontSize: 'clamp(27px, 5vw, 42px)',
            margin: '12px 0',
            lineHeight: 1.2
          }}
        >
          Boutique générale
        </h1>

        <p
          style={{
            color: '#bac3d1',
            maxWidth: 650,
            lineHeight: 1.7,
            margin: 0
          }}
        >
          Découvrez les produits numériques et les offres
          proposés par les vendeurs de Business Center International.
        </p>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            marginTop: 20
          }}
        >
          <span style={statStyle}>
            <Package size={17} />
            {products.length} produit(s) disponible(s)
          </span>

          <span style={statStyle}>
            <ShoppingBag size={17} />
            Marketplace BCI
          </span>
        </div>
      </div>

      {/* BARRE DE RECHERCHE */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 22
        }}
      >
        <div
          style={{
            flex: '1 1 240px',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 14px',
            background: '#111827',
            border: '1px solid #344054',
            borderRadius: 12
          }}
        >
          <Search size={19} color="#d5a943" />

          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Rechercher un produit..."
            style={{
              width: '100%',
              minWidth: 0,
              padding: '14px 0',
              color: '#fff',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 14
            }}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              style={clearButtonStyle}
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 12px',
            background: '#111827',
            border: '1px solid #344054',
            borderRadius: 12
          }}
        >
          <Filter size={17} color="#d5a943" />

          <select
            value={sortOrder}
            onChange={event => setSortOrder(event.target.value)}
            style={{
              padding: '13px 2px',
              color: '#fff',
              background: '#111827',
              border: 'none',
              outline: 'none',
              fontSize: 13
            }}
          >
            <option value="recent">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadProducts}
          disabled={loading}
          style={{
            ...refreshButtonStyle,
            opacity: loading ? 0.6 : 1
          }}
        >
          <RefreshCw size={17} />
          Actualiser
        </button>
      </div>

      {/* FILTRES CATÉGORIES */}
      <div
        style={{
          display: 'flex',
          gap: 9,
          overflowX: 'auto',
          paddingBottom: 12,
          marginBottom: 20
        }}
      >
        {CATEGORIES.map(item => {
          const active = selectedCategory === item.id;

          return (
            <button
              type="button"
              key={item.id}
              onClick={() => setSelectedCategory(item.id)}
              style={{
                flexShrink: 0,
                padding: '10px 15px',
                borderRadius: 25,
                border: active
                  ? '1px solid #d5a943'
                  : '1px solid #344054',
                color: active ? '#101522' : '#d4dbe7',
                background: active ? '#d5a943' : '#111827',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer'
              }}
            >
              {item.label}

              {item.id !== 'all' && categoryCounts[item.id] > 0
                ? ` (${categoryCounts[item.id]})`
                : ''}
            </button>
          );
        })}
      </div>

      {/* ERREUR */}
      {error && (
        <div
          style={{
            padding: 18,
            marginBottom: 20,
            background: '#421c22',
            border: '1px solid #a33b49',
            borderRadius: 12,
            color: '#ffd6da'
          }}
        >
          <AlertCircle size={20} />

          <p>{error}</p>

          <button
            type="button"
            onClick={loadProducts}
            style={refreshButtonStyle}
          >
            Réessayer
          </button>
        </div>
      )}

      {/* CHARGEMENT */}
      {loading && (
        <div
          style={{
            padding: 55,
            textAlign: 'center',
            color: '#d5a943'
          }}
        >
          <RefreshCw
            size={32}
            className="bci-spin"
            style={{ animation: 'bciSpin 1s linear infinite' }}
          />

          <p style={{ color: '#cbd5e1' }}>
            Chargement des produits...
          </p>
        </div>
      )}

      {/* LISTE DES PRODUITS */}
      {!loading && !error && (
        <>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 18
            }}
          >
            <h2 style={{ fontSize: 20, margin: 0 }}>
              {selectedCategory === 'all'
                ? 'Tous les produits'
                : getCategoryLabel(selectedCategory)}
            </h2>

            <span style={{ color: '#aab3c3', fontSize: 13 }}>
              {filteredProducts.length} résultat(s)
            </span>
          </div>

          {filteredProducts.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(min(100%, 245px), 1fr))',
                gap: 18
              }}
            >
              {filteredProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '55px 20px',
                borderRadius: 16,
                background: '#111827',
                border: '1px dashed #465166'
              }}
            >
              <Package
                size={45}
                color="#d5a943"
                style={{ marginBottom: 12 }}
              />

              <h3>Aucun produit trouvé</h3>

              <p style={{ color: '#aab3c3' }}>
                Aucun produit ne correspond à votre recherche
                ou à cette catégorie.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
                style={refreshButtonStyle}
              >
                Voir tous les produits
              </button>
            </div>
          )}
        </>
      )}

      {/* INFORMATIONS */}
      <div
        style={{
          marginTop: 35,
          padding: 20,
          borderRadius: 14,
          background: '#111827',
          border: '1px solid rgba(213,169,67,0.2)'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: '#e5bd59'
          }}
        >
          <Tag size={20} />
          <strong>Informations sur les produits</strong>
        </div>

        <p
          style={{
            color: '#aab3c3',
            lineHeight: 1.7,
            fontSize: 13
          }}
        >
          Les produits affichés sont ceux dont le statut est actif
          dans notre marketplace. Pour consulter un produit,
          ouvrez sa fiche. Pour l'ajouter à votre commande,
          utilisez le bouton Ajouter au panier.
        </p>
      </div>
    </section>
  );
}

const statStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  padding: '9px 12px',
  borderRadius: 9,
  color: '#f0d58e',
  background: '#ffffff12',
  fontSize: 12,
  fontWeight: 700
};

const refreshButtonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '12px 15px',
  color: '#101522',
  background: '#d5a943',
  border: 'none',
  borderRadius: 10,
  fontWeight: 800,
  fontSize: 13,
  cursor: 'pointer'
};

const clearButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: '#d5a943',
  cursor: 'pointer'
};
