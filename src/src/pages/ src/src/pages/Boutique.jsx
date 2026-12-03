
import React, { useEffect, useState } from 'react';
import {
  Store, Search, RefreshCw, ShoppingCart,
  Eye, Package, AlertCircle, Loader2
} from 'lucide-react';

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function getName(product) {
  return product?.name || product?.title || product?.nom || 'Produit BCI';
}

function getPrice(product) {
  const value = Number(product?.price ?? product?.prix ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function getImage(product) {
  return product?.image_url || product?.image || product?.cover_url || '';
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
}

export default function Boutique({
  products: externalProducts,
  onOpenProduct,
  onAddToCart
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tous');

  const categories = [
    'Tous', 'Formations', 'E-books', 'Licences',
    'Logos', 'Designs', 'Cartes Visa', 'Autres'
  ];

  async function loadProducts() {
    setLoading(true);
    setError('');

    try {
      if (Array.isArray(externalProducts)) {
        setProducts(externalProducts);
        return;
      }

      if (!API_URL) {
        setProducts([]);
        setError(
          'La boutique attend la connexion au backend. Configure VITE_API_URL pour charger les produits.'
        );
        return;
      }

      const response = await fetch(`${API_URL}/api/products`);
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || 'Impossible de charger les produits.');
      }

      const list = Array.isArray(result)
        ? result
        : result.products || result.data || [];

      setProducts(list);
    } catch (err) {
      setError(err.message || 'Erreur de chargement.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, [externalProducts]);

  const filteredProducts = products.filter((product) => {
    const name = getName(product).toLowerCase();
    const description = String(product.description || '').toLowerCase();
    const productCategory = String(
      product.category || product.categorie || 'Autres'
    ).toLowerCase();

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      description.includes(search.toLowerCase());

    const matchesCategory =
      category === 'Tous' ||
      productCategory.includes(category.toLowerCase().replace('-', ' ')) ||
      (category === 'E-books' && productCategory.includes('ebook'));

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="dashboard bci-shop">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">
            <Store size={15} /> BUSINESS CENTER INTERNATIONAL
          </span>
          <h1>La Boutique BCI</h1>
          <p>Découvre les produits proposés par nos vendeurs.</p>
        </div>

        <button
          type="button"
          className="dashboard-button"
          onClick={loadProducts}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </header>

      <section className="dashboard-welcome">
        <Package size={30} />
        <div>
          <h2>La marketplace internationale</h2>
          <p>Des produits numériques et physiques dans un seul espace.</p>
        </div>
      </section>

      <section className="dashboard-card">
        <label htmlFor="bci-shop-search">Rechercher un produit</label>
        <div className="bci-shop-search">
          <Search size={18} />
          <input
            id="bci-shop-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom du produit, formation, logo..."
          />
        </div>

        <div className="bci-shop-categories">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? 'active' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <section className="dashboard-card" role="alert">
          <AlertCircle size={20} />
          <p>{error}</p>
        </section>
      )}

      {loading ? (
        <section className="dashboard-card">
          <Loader2 size={24} />
          <p>Chargement des produits...</p>
        </section>
      ) : filteredProducts.length === 0 ? (
        <section className="dashboard-card">
          <Package size={30} />
          <h2>Aucun produit à afficher</h2>
          <p>
            Les produits publiés et autorisés apparaîtront ici.
          </p>
        </section>
      ) : (
        <section className="dashboard-grid bci-product-grid">
          {filteredProducts.map((product) => {
            const id = product.id || product.product_id;
            const image = getImage(product);

            return (
              <article className="dashboard-card bci-product-card" key={id}>
                {image ? (
                  <img
                    src={image}
                    alt={getName(product)}
                    loading="lazy"
                  />
                ) : (
                  <div className="bci-product-placeholder">
                    <Package size={38} />
                  </div>
                )}

                <span className="dashboard-tag">
                  {product.category || product.categorie || 'Produit'}
                </span>

                <h3>{getName(product)}</h3>

                <p>
                  {product.description || 'Découvrez les détails de ce produit.'}
                </p>

                <strong>{formatPrice(getPrice(product))}</strong>

                <div className="dashboard-actions">
                  <button
                    type="button"
                    className="dashboard-button"
                    onClick={() => onOpenProduct?.(product)}
                  >
                    <Eye size={16} /> Détails
                  </button>

                  <button
                    type="button"
                    className="dashboard-button"
                    onClick={() => onAddToCart?.(product)}
                  >
                    <ShoppingCart size={16} /> Ajouter
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
