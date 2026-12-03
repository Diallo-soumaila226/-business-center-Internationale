
import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MessageCircle,
  ShoppingCart,
  Package,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

const WHATSAPP_NUMBER = '22655016018';

export default function Panier({
  items = [],
  onBack,
  onUpdateQuantity,
  onRemove,
  onCheckout
}) {
  const safeItems = Array.isArray(items) ? items : [];

  const getProduct = (item) => item?.product || item || {};

  const getQuantity = (item) => {
    const quantity = Number(item?.quantity || 1);
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
  };

  const getPrice = (item) => {
    const product = getProduct(item);
    const price = Number(product?.price || 0);
    return Number.isFinite(price) && price >= 0 ? price : 0;
  };

  const totalQuantity = safeItems.reduce(
    (sum, item) => sum + getQuantity(item),
    0
  );

  const total = useMemo(
    () => safeItems.reduce(
      (sum, item) => sum + getPrice(item) * getQuantity(item),
      0
    ),
    [safeItems]
  );

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';

  const getProductName = (item) => {
    const product = getProduct(item);
    return product.name || product.title || 'Produit sans nom';
  };

  const getProductImage = (item) => {
    const product = getProduct(item);
    return product.image_url || product.image || product.imageUrl || '';
  };

  const getProductId = (item) => {
    const product = getProduct(item);
    return product.id;
  };

  const handleQuantity = (item, change) => {
    const id = getProductId(item);
    const nextQuantity = getQuantity(item) + change;

    if (nextQuantity <= 0) {
      onRemove?.(id);
      return;
    }

    onUpdateQuantity?.(id, nextQuantity);
  };

  const handleCheckout = () => {
    if (safeItems.length === 0) return;

    if (typeof onCheckout === 'function') {
      onCheckout();
      return;
    }

    const message = [
      'Bonjour Business Center International !',
      '',
      'Je souhaite commander les produits suivants :',
      ...safeItems.map((item) =>
        `- ${getProductName(item)} x${getQuantity(item)} : ${formatPrice(getPrice(item) * getQuantity(item))}`
      ),
      '',
      `Total : ${formatPrice(total)}`,
      '',
      'Merci de me donner les informations pour finaliser ma commande.'
    ].join('\n');

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  };

  return (
    <main className="min-h-screen bg-[#080d18] text-white px-4 py-8 md:px-8">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-gray-300 hover:text-yellow-400 mb-8 transition"
        >
          <ArrowLeft size={20} />
          Retour à la boutique
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-yellow-400 text-sm font-bold tracking-widest uppercase mb-2">
              Business Center International
            </p>
            <h1 className="text-3xl md:text-4xl font-black">
              Mon panier
            </h1>
            <p className="text-gray-400 mt-2">
              Retrouvez vos produits avant de passer commande.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#111b2e] border border-white/10 rounded-2xl px-5 py-4">
            <ShoppingCart className="text-yellow-400" size={25} />
            <div>
              <p className="text-2xl font-black">{totalQuantity}</p>
              <p className="text-xs text-gray-400">Article(s)</p>
            </div>
          </div>
        </div>

        {safeItems.length === 0 ? (
          <section className="text-center bg-[#111b2e] border border-white/10 rounded-3xl p-10 md:p-16">
            <div className="w-20 h-20 mx-auto rounded-full bg-yellow-400/10 flex items-center justify-center mb-6">
              <ShoppingBag size={38} className="text-yellow-400" />
            </div>

            <h2 className="text-2xl font-bold mb-3">
              Votre panier est vide
            </h2>

            <p className="text-gray-400 mb-8">
              Découvrez nos produits numériques, formations, logos et designs.
            </p>

            <button
              onClick={onBack}
              className="bg-yellow-400 text-black font-bold rounded-xl px-7 py-3 hover:bg-yellow-300 transition"
            >
              Découvrir la boutique
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <section className="lg:col-span-2 space-y-4">
              {safeItems.map((item, index) => {
                const product = getProduct(item);
                const id = getProductId(item);
                const image = getProductImage(item);
                const quantity = getQuantity(item);
                const price = getPrice(item);

                return (
                  <article
                    key={id || index}
                    className="bg-[#111b2e] border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row gap-5"
                  >
                    <div className="w-full sm:w-32 h-32 shrink-0 bg-[#1b2940] rounded-xl overflow-hidden flex items-center justify-center">
                      {image ? (
                        <img
                          src={image}
                          alt={getProductName(item)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package size={38} className="text-gray-500" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold mb-2 break-words">
                        {getProductName(item)}
                      </h3>

                      {product.category && (
                        <p className="text-xs text-yellow-400 mb-3">
                          {product.category}
                        </p>
                      )}

                      <p className="text-gray-400 text-sm">
                        Prix unitaire
                      </p>

                      <p className="text-yellow-400 font-bold text-lg">
                        {formatPrice(price)}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                        <div className="flex items-center gap-3 bg-[#080d18] rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => handleQuantity(item, -1)}
                            aria-label="Diminuer la quantité"
                            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10"
                          >
                            <Minus size={16} />
                          </button>

                          <span className="font-bold min-w-5 text-center">
                            {quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleQuantity(item, 1)}
                            aria-label="Augmenter la quantité"
                            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-gray-400">Sous-total</p>
                          <p className="font-black text-lg">
                            {formatPrice(price * quantity)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove?.(id)}
                      aria-label="Supprimer le produit"
                      className="self-end sm:self-start p-3 rounded-xl text-red-400 hover:bg-red-500/10 transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit bg-[#111b2e] border border-white/10 rounded-3xl p-6 sticky top-6">
              <h2 className="text-xl font-black mb-6">
                Résumé de la commande
              </h2>

              <div className="flex justify-between text-gray-400 mb-4">
                <span>Nombre d'articles</span>
                <span>{totalQuantity}</span>
              </div>

              <div className="flex justify-between text-gray-400 mb-4">
                <span>Sous-total</span>
                <span>{formatPrice(total)}</span>
              </div>

              <div className="border-t border-white/10 my-5" />

              <div className="flex justify-between items-center gap-3 mb-7">
                <span className="font-bold">Total à payer</span>
                <span className="text-yellow-400 text-xl font-black">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-3 bg-yellow-400 text-black font-black py-4 rounded-xl hover:bg-yellow-300 transition"
              >
                <MessageCircle size={20} />
                Commander sur WhatsApp
              </button>

              <div className="mt-6 space-y-4 text-sm text-gray-400">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={19} className="text-green-400" />
                  Assistance Business Center
                </div>

                <div className="flex items-center gap-3">
                  <CreditCard size={19} className="text-yellow-400" />
                  Modalités de paiement confirmées avec le support
                </div>
              </div>

              <p className="text-xs text-gray-500 text-center mt-6">
                Votre commande sera confirmée par notre équipe.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
