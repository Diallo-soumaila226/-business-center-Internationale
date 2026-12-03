
import React, { useEffect, useRef, useState } from 'react';

import {
  Store,
  PackagePlus,
  Boxes,
  Wallet,
  History,
  User,
  LogOut,
  ArrowLeft,
  ShieldCheck,
  Upload,
  FileCheck,
  Loader2,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Headphones
} from 'lucide-react';

import {
  submitSellerVerification,
  getSellerVerificationStatus
} from '../services/sellerVerificationService.js';

import {
  uploadIdentityDocument,
  uploadSellerSelfie
} from '../services/storageService.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

const WHATSAPP_NUMBER = '22655016018';

export default function Vendeur({ onBack, onLogout }) {
  const [fullName, setFullName] = useState('');
  const [idType, setIdType] = useState('national_id');
  const [idNumber, setIdNumber] = useState('');

  const [identityFile, setIdentityFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);

  const [verification, setVerification] = useState(null);

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const identityInputRef = useRef(null);
  const selfieInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadVerification() {
      try {
        const result = await getSellerVerificationStatus();

        if (active) {
          setVerification(result || null);
        }
      } catch (error) {
        if (active) {
          setErrorMessage(
            error.message || 'Impossible de charger le statut de vérification.'
          );
        }
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    }

    loadVerification();

    return () => {
      active = false;
    };
  }, []);

  function validateFile(file, label) {
    if (!file) {
      throw new Error(`Veuillez sélectionner ${label}.`);
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error(
        `${label} : seuls les formats JPG, PNG et WEBP sont acceptés.`
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(
        `${label} : le fichier ne doit pas dépasser 5 Mo.`
      );
    }
  }

  function handleIdentityChange(event) {
    setErrorMessage('');

    const file = event.target.files?.[0] || null;

    if (!file) {
      setIdentityFile(null);
      return;
    }

    try {
      validateFile(file, 'La pièce d’identité');
      setIdentityFile(file);
    } catch (error) {
      setIdentityFile(null);
      event.target.value = '';
      setErrorMessage(error.message);
    }
  }

  function handleSelfieChange(event) {
    setErrorMessage('');

    const file = event.target.files?.[0] || null;

    if (!file) {
      setSelfieFile(null);
      return;
    }

    try {
      validateFile(file, 'Le selfie');
      setSelfieFile(file);
    } catch (error) {
      setSelfieFile(null);
      event.target.value = '';
      setErrorMessage(error.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setErrorMessage('');

    if (loading) return;

    if (!fullName.trim() || !idNumber.trim()) {
      setErrorMessage('Veuillez remplir tous les champs.');
      return;
    }

    try {
      validateFile(identityFile, 'La pièce d’identité');
      validateFile(selfieFile, 'Le selfie');
    } catch (error) {
      setErrorMessage(error.message);
      return;
    }

    setLoading(true);

    try {
      const idPhotoPath =
        await uploadIdentityDocument(identityFile);

      const selfiePath =
        await uploadSellerSelfie(selfieFile);

      await submitSellerVerification({
        fullName: fullName.trim(),
        idType,
        idNumber: idNumber.trim(),
        idPhotoPath,
        selfiePath
      });

      const result = await getSellerVerificationStatus();

      setVerification(result || null);

      setMessage(
        'Votre demande de vérification a été envoyée avec succès. Notre équipe va examiner vos documents.'
      );

      setFullName('');
      setIdNumber('');
      setIdentityFile(null);
      setSelfieFile(null);

      if (identityInputRef.current) {
        identityInputRef.current.value = '';
      }

      if (selfieInputRef.current) {
        selfieInputRef.current.value = '';
      }
    } catch (error) {
      setErrorMessage(
        error.message || 'Une erreur est survenue pendant l’envoi.'
      );
    } finally {
      setLoading(false);
    }
  }

  const statusLabels = {
    pending: 'En attente de validation',
    approved: 'Compte vendeur vérifié',
    rejected: 'Demande refusée'
  };

  const statusIcons = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle
  };

  const status = verification?.status;
  const StatusIcon = statusIcons[status] || AlertCircle;

  const statusColors = {
    pending: 'text-yellow-400',
    approved: 'text-green-400',
    rejected: 'text-red-400'
  };

  function openSupport() {
    const message =
      'Bonjour Business Center International. Je souhaite obtenir de l’aide concernant mon espace vendeur.';

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank'
    );
  }

  const dashboardItems = [
    {
      icon: PackagePlus,
      title: 'Ajouter un produit',
      description: 'Prépare tes produits pour les soumettre à validation.',
      status: 'À connecter'
    },
    {
      icon: Boxes,
      title: 'Mes produits',
      description: 'Retrouve les produits de ta boutique.',
      status: 'À connecter'
    },
    {
      icon: Wallet,
      title: 'Mon portefeuille',
      description: 'Consulte tes revenus et ton solde disponible.',
      status: 'À connecter'
    },
    {
      icon: History,
      title: 'Historique',
      description: 'Retrouve tes ventes et demandes de retrait.',
      status: 'À connecter'
    },
    {
      icon: User,
      title: 'Mon profil',
      description: 'Consulte les informations de ton activité.',
      status: 'À connecter'
    }
  ];

  return (
    <main className="dashboard min-h-screen px-4 py-8 md:px-8">

      <div className="max-w-6xl mx-auto">

        <header className="dashboard-header flex flex-wrap justify-between items-center gap-5 mb-8">
          <div>
            <span className="dashboard-tag">
              BUSINESS CENTER INTERNATIONAL
            </span>

            <h1 className="text-3xl md:text-4xl font-black mt-3">
              Espace Vendeur
            </h1>

            <p className="mt-2 opacity-70">
              Gère et développe ton activité commerciale sur BCI.
            </p>
          </div>

          <button
            onClick={onLogout}
            className="dashboard-button flex items-center gap-2"
          >
            <LogOut size={17} />
            Déconnexion
          </button>
        </header>

        <section className="dashboard-welcome rounded-2xl p-6 md:p-8 mb-8">
          <div className="flex flex-wrap items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-yellow-400/15 flex items-center justify-center">
              <Store size={34} />
            </div>

            <div className="flex-1">
              <h2 className="text-2xl font-black">
                Bienvenue dans ton espace vendeur !
              </h2>

              <p className="mt-2 opacity-70">
                Prépare ta boutique et développe tes ventes sur notre marketplace.
              </p>
            </div>

            <ShieldCheck size={38} />
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl md:text-2xl font-bold mb-5">
            Tableau de bord
          </h2>

          <div className="dashboard-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dashboardItems.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="dashboard-card rounded-2xl p-6"
                >
                  <Icon size={28} className="mb-4" />

                  <h3 className="text-lg font-bold mb-2">
                    {item.title}
                  </h3>

                  <p className="text-sm opacity-70 leading-6 mb-4">
                    {item.description}
                  </p>

                  <span className="inline-flex items-center gap-2 text-xs font-bold opacity-70">
                    <Clock size={14} />
                    {item.status}
                  </span>
                </article>
              );
            })}
          </div>
        </section>

        <section className="dashboard-card seller-verification rounded-2xl p-6 md:p-8 mb-8">

          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck size={27} />
            <div>
              <h2 className="text-xl md:text-2xl font-black">
                Vérification du compte vendeur
              </h2>

              <p className="text-sm opacity-70 mt-1">
                Cette étape permet de confirmer ton identité.
              </p>
            </div>
          </div>

          {pageLoading ? (
            <div className="flex items-center gap-3 py-5">
              <Loader2 size={22} className="animate-spin" />
              Chargement de ton statut...
            </div>
          ) : (
            <>
              {verification ? (
                <div className="border border-white/10 rounded-xl p-5 mb-6">
                  <div className={`flex items-center gap-3 font-bold ${statusColors[status] || ''}`}>
                    <StatusIcon size={25} />

                    {statusLabels[status] || status || 'Statut inconnu'}
                  </div>

                  {status === 'pending' && (
                    <p className="text-sm opacity-70 mt-3">
                      Ta demande est en cours d'examen par l'administration. Tu seras informé après la décision.
                    </p>
                  )}

                  {status === 'approved' && (
                    <p className="text-sm opacity-70 mt-3">
                      Félicitations ! Ton compte vendeur a été approuvé.
                    </p>
                  )}

                  {status === 'rejected' && (
                    <p className="text-sm opacity-70 mt-3">
                      Ta demande n'a pas été acceptée. Tu peux consulter l'administration pour connaître la raison et soumettre une nouvelle demande si nécessaire.
                    </p>
                  )}
                </div>
              ) : (
                <div className="border border-yellow-400/20 rounded-xl p-5 mb-6">
                  <p className="text-sm">
                    Ton compte doit être vérifié avant l'activation de tes fonctionnalités de vente.
                  </p>
                </div>
              )}

              {(!verification || status === 'rejected') && (
                <form onSubmit={handleSubmit} className="space-y-5">

                  <div>
                    <label className="block font-bold mb-2">
                      Nom complet
                    </label>

                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Ton nom complet"
                      required
                      disabled={loading}
                      className="w-full rounded-xl p-3 bg-black/20 border border-white/15 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-2">
                      Type de pièce d'identité
                    </label>

                    <select
                      value={idType}
                      onChange={(event) => setIdType(event.target.value)}
                      disabled={loading}
                      className="w-full rounded-xl p-3 bg-black/20 border border-white/15 outline-none"
                    >
                      <option value="national_id">
                        Carte nationale d'identité
                      </option>

                      <option value="passport">
                        Passeport
                      </option>

                      <option value="driving_license">
                        Permis de conduire
                      </option>

                      <option value="other">
                        Autre document officiel
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-2">
                      Numéro de la pièce
                    </label>

                    <input
                      type="text"
                      value={idNumber}
                      onChange={(event) => setIdNumber(event.target.value)}
                      placeholder="Numéro du document"
                      required
                      disabled={loading}
                      autoComplete="off"
                      className="w-full rounded-xl p-3 bg-black/20 border border-white/15 outline-none"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 font-bold mb-2">
                      <Upload size={18} />
                      Photo de la pièce d'identité
                    </label>

                    <input
                      ref={identityInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleIdentityChange}
                      required
                      disabled={loading}
                      className="w-full rounded-xl p-3 bg-black/20 border border-white/15"
                    />

                    {identityFile && (
                      <p className="text-sm text-green-400 mt-2">
                        <FileCheck size={16} className="inline mr-2" />
                        {identityFile.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-2 font-bold mb-2">
                      <Upload size={18} />
                      Photo selfie
                    </label>

                    <input
                      ref={selfieInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSelfieChange}
                      required
                      disabled={loading}
                      className="w-full rounded-xl p-3 bg-black/20 border border-white/15"
                    />

                    {selfieFile && (
                      <p className="text-sm text-green-400 mt-2">
                        <FileCheck size={16} className="inline mr-2" />
                        {selfieFile.name}
                      </p>
                    )}
                  </div>

                  <p className="text-xs opacity-70">
                    Formats acceptés : JPG, PNG et WEBP. Taille maximale : 5 Mo par image.
                  </p>

                  <button
                    type="submit"
                    disabled={loading}
                    className="dashboard-button flex items-center justify-center gap-2 w-full sm:w-auto disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={18} />
                        Envoyer ma demande de vérification
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}

          {message && (
            <div role="status" className="mt-5 p-4 rounded-xl border border-green-500/30 text-green-400">
              <CheckCircle size={18} className="inline mr-2" />
              {message}
            </div>
          )}

          {errorMessage && (
            <div role="alert" className="mt-5 p-4 rounded-xl border border-red-500/30 text-red-400">
              <AlertCircle size={18} className="inline mr-2" />
              {errorMessage}
            </div>
          )}

        </section>

        <section className="dashboard-card rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Headphones size={27} />

            <div>
              <h2 className="text-xl font-bold">
                Assistance vendeur
              </h2>

              <p className="text-sm opacity-70">
                Besoin d'aide concernant ta vérification ?
              </p>
            </div>
          </div>

          <button
            onClick={openSupport}
            className="dashboard-button"
          >
            Contacter le support WhatsApp
          </button>
        </section>

        <button
          onClick={onBack}
          className="dashboard-back flex items-center gap-2"
        >
          <ArrowLeft size={17} />
          Retour à l'accueil
        </button>

        <p className="dashboard-note mt-8">
          Les produits, ventes, portefeuilles et retraits seront connectés
          aux services sécurisés de Supabase dans les prochaines étapes.
        </p>

      </div>
    </main>
  );
}
