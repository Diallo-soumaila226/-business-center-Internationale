
import React from 'react';
import {
  ArrowLeft, ShoppingCart, Package,
  ShieldCheck, Store, CheckCircle
} from 'lucide-react';

function priceOf(product) {
  const value = Number(product?.price ?? product?.prix ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
}

export default function Produit({
  product,
  onBack,
  onAddToCart
}) {
  if (!product) {
    return (
      <main className="dashboard">
        <section className="dashboard-card">
          <Package size={34} />
          <h2>Produit introuvable</h2>
          <p>Ce produit n'est pas disponible ou n'a pas été sélectionné.</p>
          <button
            type="button"
            className="dashboard-button"
            onClick={onBack}
          >
            <ArrowLeft size={16} /> Retour à la boutique
          </button>
        </section>
      </main>
    );
  }

  const name =
    product.name || product.title || product.nom || 'Produit BCI';

  const image =
    product.image_url || product.image || product.cover_url || '';

  const description =
    product.description || 'Aucune description supplémentaire disponible.';

  const category =
    product.category || product.categorie || 'Produit';

  const seller =
    product.seller_name || product.store_name || 'Vendeur BCI';

  return (
    <main className="dashboard bci-product-detail">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">
            <Package size={15} /> FICHE PRODUIT
          </span>
          <h1>Détails du produit</h1>
          <p>Consulte les informations avant de commander.</p>
        </div>

        <button
          type="button"
          className="dashboard-button"
          onClick={onBack}
        >
          <ArrowLeft size={16} /> Retour
        </button>
      </header>

      <section className="dashboard-card bci-product-detail-layout">
        <div className="bci-product-detail-image">
          {image ? (
            <img src={image} alt={name} />
          ) : (
            <div className="bci-product-placeholder">
              <Package size={55} />
            </div>
          )}
        </div>

        <div className="bci-product-detail-info">
          <span className="dashboard-tag">{category}</span>
          <h2>{name}</h2>

          <h3 className="bci-product-price">
            {formatPrice(priceOf(product))}
          </h3>

          <p>{description}</p>

          <div className="bci-product-trust">
            <p><ShieldCheck size={17} /> Produit proposé sur BCI</p>
            <p><Store size={17} /> Boutique : {seller}</p>
            <p><CheckCircle size={17} /> Consulte les informations avant achat</p>
          </div>

          <button
            type="button"
            className="dashboard-button"
            onClick={() => onAddToCart?.(product)}
          >
            <ShoppingCart size={18} /> Ajouter au panier
          </button>
        </div>
      </section>
    </main>
  );
}
