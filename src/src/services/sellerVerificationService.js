
import React, { useEffect, useState } from 'react';

import {
  ShieldCheck,
  Upload,
  Camera,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Lock
} from 'lucide-react';

import {
  submitSellerVerification,
  getSellerVerificationStatus
} from '../../services/sellerVerificationService.js';

import {
  uploadIdentityDocument,
  uploadSellerSelfie
} from '../../services/storageService.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

export default function SellerVerification() {
  const [fullName, setFullName] = useState('');
  const [idType, setIdType] = useState('national_id');
  const [idNumber, setIdNumber] = useState('');

  const [idPhoto, setIdPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);

  const [verification, setVerification] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadVerification();
  }, []);

  async function loadVerification() {
    try {
      setLoading(true);
      setError('');

      const result = await getSellerVerificationStatus();

      setVerification(result || null);
    } catch (err) {
      setError(
        err.message || 'Impossible de charger votre statut.'
      );
    } finally {
      setLoading(false);
    }
  }

  function validateFiles() {
    if (!idPhoto || !selfie) {
      throw new Error(
        'Veuillez sélectionner votre pièce d’identité et votre selfie.'
      );
    }

    for (const file of [idPhoto, selfie]) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error(
          'Formats acceptés : JPG, PNG ou WEBP.'
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        throw new Error(
          'Chaque image doit peser au maximum 5 Mo.'
        );
      }
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage('');
    setError('');

    if (!fullName.trim() || !idNumber.trim()) {
      setError(
        'Veuillez remplir tous les champs obligatoires.'
      );
      return;
    }

    try {
      validateFiles();

      setUploading(true);

      // Téléversement de la pièce d'identité
      const idPhotoPath = await uploadIdentityDocument(idPhoto);

      // Téléversement du selfie
      const selfiePath = await uploadSellerSelfie(selfie);

      // Enregistrement de la demande dans Supabase
      await submitSellerVerification({
        fullName: fullName.trim(),
        idType,
        idNumber: idNumber.trim(),
        idPhotoPath,
        selfiePath
      });

      setMessage(
        'Votre demande de vérification a été envoyée avec succès.'
      );

      setIdPhoto(null);
      setSelfie(null);
      setIdNumber('');

      // Actualiser le statut
      await loadVerification();

    } catch (err) {
      setError(
        err.message || 'Une erreur est survenue pendant l’envoi.'
      );
    } finally {
      setUploading(false);
    }
  }

  function getStatus() {
    if (!verification) return null;

    const statuses = {
      pending: {
        label: 'En attente',
        description: 'Votre dossier est en cours d’examen.',
        icon: Clock,
        color: 'text-amber-400',
        background: 'bg-amber-500/10'
      },

      approved: {
        label: 'Approuvé',
        description: 'Votre identité a été vérifiée.',
        icon: CheckCircle,
        color: 'text-green-400',
        background: 'bg-green-500/10'
      },

      rejected: {
        label: 'Rejeté',
        description:
          'Votre dossier nécessite une nouvelle vérification.',
        icon: XCircle,
        color: 'text-red-400',
        background: 'bg-red-500/10'
      }
    };

    return statuses[verification.status] || {
      label: verification.status || 'Inconnu',
      description: 'Statut de votre demande.',
      icon: AlertCircle,
      color: 'text-gray-400',
      background: 'bg-gray-500/10'
    };
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center text-white">
        <Loader2 className="animate-spin mr-3" />
        Chargement de votre dossier...
      </div>
    );
  }

  const status = getStatus();
  const StatusIcon = status?.icon;

  const isPending = verification?.status === 'pending';
  const isApproved = verification?.status === 'approved';

  return (
    <div className="min-h-screen bg-[#080b14] text-white px-4 py-8">

      <div className="max-w-3xl mx-auto">

        {/* En-tête */}
        <div className="text-center mb-8">

          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 mb-4">
            <ShieldCheck className="w-9 h-9 text-yellow-400" />
          </div>

          <h1 className="text-3xl font-bold">
            Vérification du vendeur
          </h1>

          <p className="text-gray-400 mt-3">
            Business Center International
          </p>

          <p className="text-sm text-gray-500 mt-2">
            Vérifiez votre identité pour accéder aux fonctionnalités
            de vente de notre marketplace.
          </p>

        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
            <AlertCircle className="inline w-5 h-5 mr-2" />
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-300">
            <CheckCircle className="inline w-5 h-5 mr-2" />
            {message}
          </div>
        )}

        {/* Statut de vérification */}
        {status && (
          <div className={`mb-6 p-5 rounded-2xl border border-white/10 ${status.background}`}>

            <div className="flex items-center gap-3">

              <StatusIcon className={`w-8 h-8 ${status.color}`} />

              <div>
                <h2 className={`font-bold text-lg ${status.color}`}>
                  {status.label}
                </h2>

                <p className="text-gray-300 text-sm">
                  {status.description}
                </p>
              </div>

            </div>

            <button
              type="button"
              onClick={loadVerification}
              disabled={loading}
              className="mt-4 flex items-center gap-2 text-sm text-gray-300 hover:text-yellow-400 disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4" />
              Actualiser le statut
            </button>

          </div>
        )}

        {/* Dossier approuvé */}
        {isApproved && (
          <div className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20 text-center">

            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />

            <h2 className="text-xl font-bold">
              Félicitations !
            </h2>

            <p className="text-gray-300 mt-2">
              Votre identité est vérifiée. Vous pouvez accéder
              aux fonctionnalités vendeur autorisées par BCI.
            </p>

          </div>
        )}

        {/* Dossier en attente */}
        {isPending && (
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20">

            <p className="text-gray-200">
              Votre dossier a été transmis à l’administration.
              Veuillez patienter pendant son examen.
            </p>

          </div>
        )}

        {/* Formulaire : nouveau dossier ou dossier rejeté */}
        {!isApproved && !isPending && (

          <form
            onSubmit={handleSubmit}
            className="bg-[#111827] border border-white/10 rounded-2xl p-5 md:p-8 space-y-6"
          >

            <div>
              <h2 className="text-xl font-bold mb-2">
                Informations personnelles
              </h2>

              <p className="text-sm text-gray-400">
                Utilisez des informations correspondant à votre
                pièce d’identité.
              </p>
            </div>

            {/* Nom complet */}
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Nom complet *
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Votre nom complet"
                required
                disabled={uploading}
                autoComplete="name"
                className="w-full p-3 rounded-xl bg-[#080b14] border border-white/10 outline-none focus:border-yellow-500"
              />
            </div>

            {/* Type de pièce */}
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Type de pièce d’identité *
              </label>

              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                disabled={uploading}
                className="w-full p-3 rounded-xl bg-[#080b14] border border-white/10 outline-none focus:border-yellow-500"
              >
                <option value="national_id">
                  Carte nationale d’identité
                </option>

                <option value="passport">
                  Passeport
                </option>

                <option value="driver_license">
                  Permis de conduire
                </option>

                <option value="other">
                  Autre document accepté
                </option>
              </select>
            </div>

            {/* Numéro de pièce */}
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                Numéro de la pièce *
              </label>

              <input
                type="text"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="Numéro du document"
                required
                disabled={uploading}
                autoComplete="off"
                className="w-full p-3 rounded-xl bg-[#080b14] border border-white/10 outline-none focus:border-yellow-500"
              />
            </div>

            {/* Photo de la pièce */}
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                <FileText className="inline w-4 h-4 mr-2 text-yellow-400" />
                Photo de votre pièce d’identité *
              </label>

              <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/20 bg-[#080b14] cursor-pointer hover:border-yellow-500">

                <Upload className="w-8 h-8 text-yellow-400 mb-2" />

                <span className="text-sm text-gray-300 text-center">
                  {idPhoto
                    ? idPhoto.name
                    : 'Sélectionner la photo de votre pièce'}
                </span>

                <span className="text-xs text-gray-500 mt-2">
                  JPG, PNG ou WEBP - Maximum 5 Mo
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading}
                  onChange={(e) =>
                    setIdPhoto(e.target.files?.[0] || null)
                  }
                  className="hidden"
                />

              </label>
            </div>

            {/* Selfie */}
            <div>
              <label className="block text-sm mb-2 text-gray-300">
                <Camera className="inline w-4 h-4 mr-2 text-yellow-400" />
                Votre selfie *
              </label>

              <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/20 bg-[#080b14] cursor-pointer hover:border-yellow-500">

                <Camera className="w-8 h-8 text-yellow-400 mb-2" />

                <span className="text-sm text-gray-300 text-center">
                  {selfie
                    ? selfie.name
                    : 'Sélectionner une photo de votre visage'}
                </span>

                <span className="text-xs text-gray-500 mt-2">
                  Photo claire et récente - Maximum 5 Mo
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="user"
                  disabled={uploading}
                  onChange={(e) =>
                    setSelfie(e.target.files?.[0] || null)
                  }
                  className="hidden"
                />

              </label>
            </div>

            {/* Confidentialité */}
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">

              <Lock className="inline w-5 h-5 text-blue-400 mr-2" />

              <span className="text-sm text-gray-300">
                Vos documents sont confidentiels. Ils doivent être
                conservés dans le stockage privé de BCI et accessibles
                uniquement aux personnes autorisées.
              </span>

            </div>

            {/* Bouton d'envoi */}
            <button
              type="submit"
              disabled={uploading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 text-black font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >

              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Soumettre ma vérification
                </>
              )}

            </button>

            <p className="text-xs text-center text-gray-500">
              En soumettant ce formulaire, vous autorisez BCI à
              examiner les documents transmis pour vérifier votre
              identité. Consultez également la politique de
              confidentialité de la plateforme.
            </p>

          </form>
        )}

        {/* Pied de page */}
        <div className="text-center mt-8 text-xs text-gray-500">
          © Business Center International - Sécurité des vendeurs
        </div>

      </div>
    </div>
  );
}
