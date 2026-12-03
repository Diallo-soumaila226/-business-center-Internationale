
import React from 'react';
import {
  ShoppingCart, Trash2, Plus, Minus,
  ArrowLeft, Package, CreditCard
} from 'lucide-react';

function priceOf(product) {
  const value = Number(product?.price ?? product?.prix ?? 0);
  return Number.isFinite(value) ? value : 0;
}

function nameOf(product) {
  return product?.name || product?.title || product?.nom || 'Produit BCI';
}

function imageOf(product) {
  return product?.image_url || product?.image || product?.cover_url || '';
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';
}

export default function Panier({
  items = [],
  onBack,
  onUpdateQuantity,
  onRemove,
  onCheckout,
  checkoutLoading = false
}) {
  const safeItems = Array.isArray(items) ? items : [];

  const total = safeItems.reduce((sum, item) => {
    const product = item.product || item;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    return sum + priceOf(product) * quantity;
  }, 0);

  return (
    <main className="dashboard bci-cart">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">
            <ShoppingCart size={15} /> ESPACE CLIENT
          </span>
          <h1>Mon panier</h1>
          <p>Vérifie tes articles avant de continuer.</p>
        </div>

        <button
          type="button"
          className="dashboard-button"
          onClick={onBack}
        >
          <ArrowLeft size={16} /> Continuer les achats
        </button>
      </header>

      {safeItems.length === 0 ? (
        <section className="dashboard-card">
          <ShoppingCart size={36} />
          <h2>Ton panier est vide</h2>
          <p>Ajoute des produits depuis la boutique BCI.</p>
          <button
            type="button"
            className="dashboard-button"
            onClick={onBack}
          >
            Découvrir la boutique
          </button>
        </section>
      ) : (
        <>
          <section className="dashboard-grid">
            {safeItems.map((item) => {
              const product = item.product || item;
              const id = product.id || product.product_id;
              const quantity = Math.max(1, Number(item.quantity) || 1);
              const image = imageOf(product);

              return (
                <article className="dashboard-card bci-cart-item" key={id}>
                  {image ? (
                    <img src={image} alt={nameOf(product)} />
                  ) : (
                    <div className="bci-product-placeholder">
                      <Package size={30} />
                    </div>
                  )}

                  <div className="bci-cart-info">
                    <h3>{nameOf(product)}</h3>
                    <p>{formatPrice(priceOf(product))} / unité</p>
                    <strong>
                      {formatPrice(priceOf(product) * quantity)}
                    </strong>

                    <div className="bci-quantity">
                      <button
                        type="button"
                        aria-label="Diminuer la quantité"
                        onClick={() => onUpdateQuantity?.(id, quantity - 1)}
                        disabled={quantity <= 1}
                      >
                        <Minus size={15} />
                      </button>

                      <span>{quantity}</span>

                      <button
                        type="button"
                        aria-label="Augmenter la quantité"
                        onClick={() => onUpdateQuantity?.(id, quantity + 1)}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="dashboard-button"
                    onClick={() => onRemove?.(id)}
                    aria-label={`Supprimer ${nameOf(product)}`}
                  >
                    <Trash2 size={16} /> Retirer
                  </button>
                </article>
              );
            })}
          </section>

          <section className="dashboard-card bci-cart-total">
            <h2>Récapitulatif</h2>
            <p>Nombre d'articles : {safeItems.reduce(
              (sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0
            )}</p>

            <div className="bci-total-line">
              <span>Total à payer</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              type="button"
              className="dashboard-button"
              onClick={() => onCheckout?.(safeItems)}
              disabled={checkoutLoading || !onCheckout}
            >
              <CreditCard size={17} />
              {checkoutLoading ? 'Préparation...' : 'Continuer vers le paiement'}
            </button>

            <p className="bci-cart-note">
              Le paiement ne sera considéré comme confirmé qu'après
              vérification par le système de paiement.
            </p>
          </section>
        </>
      )}
    </main>
  );
}
