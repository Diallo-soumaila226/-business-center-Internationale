
import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingCart,
  MessageCircle,
  ShieldCheck,
  Package,
  CheckCircle,
  Plus,
  Minus,
  Truck,
  Download
} from 'lucide-react';

const WHATSAPP_NUMBER = '22655016018';

export default function Produit({
  product,
  onBack,
  onAddToCart
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <main className="min-h-screen bg-[#080d18] text-white flex items-center justify-center p-6">
        <div className="text-center">
          <Package size={55} className="text-yellow-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-3">Produit introuvable</h1>
          <p className="text-gray-400 mb-6">
            Ce produit n'est pas disponible actuellement.
          </p>
          <button
            onClick={onBack}
            className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-bold"
          >
            Retour à la boutique
          </button>
        </div>
      </main>
    );
  }

  const name = product.name || product.title || 'Produit BCI';
  const description =
    product.description || 'Découvrez ce produit proposé sur Business Center International.';
  const price = Number(product.price || 0);
  const image = product.image_url || product.image || product.imageUrl || '';
  const category = product.category || 'Produit';
  const productType = product.product_type || 'digital';

  const formatPrice = (value) =>
    new Intl.NumberFormat('fr-FR').format(value) + ' FCFA';

  const increase = () => {
    setQuantity((previous) => Math.min(previous + 1, 99));
    setAdded(false);
  };

  const decrease = () => {
    setQuantity((previous) => Math.max(previous - 1, 1));
    setAdded(false);
  };

  const handleAddToCart = () => {
    if (typeof onAddToCart !== 'function') return;

    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }

    setAdded(true);
  };

  const handleWhatsApp = () => {
    const message = [
      'Bonjour Business Center International !',
      '',
      'Je souhaite avoir des informations sur ce produit :',
      `Produit : ${name}`,
      `Catégorie : ${category}`,
      `Quantité : ${quantity}`,
      `Prix unitaire : ${formatPrice(price)}`,
      `Total estimé : ${formatPrice(price * quantity)}`,
      '',
      'Merci de me renseigner sur la commande.'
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
          className="flex items-center gap-2 text-gray-300 hover:text-yellow-400 mb-8 transition"
        >
          <ArrowLeft size={20} />
          Retour à la boutique
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          <div className="bg-[#111b2e] border border-white/10 rounded-3xl overflow-hidden min-h-[300px] flex items-center justify-center">
            {image ? (
              <img
                src={image}
                alt={name}
                className="w-full max-h-[550px] object-contain"
              />
            ) : (
              <div className="text-center p-10">
                <Package size={80} className="text-yellow-400 mx-auto mb-4" />
                <p className="text-gray-400">Image non disponible</p>
              </div>
            )}
          </div>

          <section className="flex flex-col justify-center">
            <span className="inline-flex w-fit px-4 py-2 rounded-full bg-yellow-400/10 text-yellow-400 text-sm font-bold mb-5">
              {category}
            </span>

            <h1 className="text-3xl md:text-5xl font-black leading-tight mb-5">
              {name}
            </h1>

            <div className="text-3xl font-black text-yellow-400 mb-6">
              {formatPrice(price)}
            </div>

            <div className="border-t border-white/10 pt-6 mb-6">
              <h2 className="text-lg font-bold mb-3">
                Description du produit
              </h2>
              <p className="text-gray-300 leading-7 whitespace-pre-line">
                {description}
              </p>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3 text-gray-300">
                <CheckCircle size={19} className="text-green-400" />
                Produit proposé sur la marketplace BCI
              </div>

              <div className="flex items-center gap-3 text-gray-300">
                {productType === 'physical' ? (
                  <Truck size={19} className="text-yellow-400" />
                ) : (
                  <Download size={19} className="text-yellow-400" />
                )}
                {productType === 'physical'
                  ? 'Produit physique'
                  : 'Produit numérique'}
              </div>

              <div className="flex items-center gap-3 text-gray-300">
                <ShieldCheck size={19} className="text-green-400" />
                Assistance Business Center International
              </div>
            </div>

            <div className="bg-[#111b2e] border border-white/10 rounded-2xl p-5 mb-6">
              <p className="text-sm text-gray-400 mb-3">Choisir la quantité</p>

              <div className="flex items-center gap-5">
                <button
                  onClick={decrease}
                  className="w-11 h-11 rounded-xl bg-[#080d18] flex items-center justify-center hover:bg-white/10"
                  aria-label="Diminuer"
                >
                  <Minus size={18} />
                </button>

                <span className="text-xl font-black min-w-6 text-center">
                  {quantity}
                </span>

                <button
                  onClick={increase}
                  className="w-11 h-11 rounded-xl bg-[#080d18] flex items-center justify-center hover:bg-white/10"
                  aria-label="Augmenter"
                >
                  <Plus size={18} />
                </button>

                <div className="ml-auto text-right">
                  <p className="text-xs text-gray-400">Total estimé</p>
                  <p className="font-black text-yellow-400">
                    {formatPrice(price * quantity)}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full flex items-center justify-center gap-3 bg-yellow-400 text-black font-black py-4 rounded-xl hover:bg-yellow-300 transition"
            >
              {added ? <CheckCircle size={21} /> : <ShoppingCart size={21} />}
              {added ? 'Ajout effectué !' : 'Ajouter au panier'}
            </button>

            <button
              onClick={handleWhatsApp}
              className="w-full flex items-center justify-center gap-3 mt-3 border border-green-500/40 text-green-400 font-bold py-4 rounded-xl hover:bg-green-500/10 transition"
            >
              <MessageCircle size={21} />
              Demander des informations
            </button>

            <p className="text-xs text-gray-500 text-center mt-5">
              Le prix et les modalités de livraison seront confirmés avant le paiement.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

