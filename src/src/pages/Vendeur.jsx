
import React, { useEffect, useState } from 'react';
import {
  Store, PackagePlus, Boxes, Wallet,
  History, User, LogOut, ArrowLeft, ShieldCheck,
  Upload, FileCheck, Loader2
} from 'lucide-react';

import {
  submitSellerVerification,
  getSellerVerificationStatus
} from '../services/sellerVerificationService.js';

import {
  uploadIdentityDocument,
  uploadSellerSelfie
} from '../services/storageService.js';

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

  useEffect(() => {
    let active = true;

    async function loadVerification() {
      try {
        const result = await getSellerVerificationStatus();
        if (active) setVerification(result);
      } catch (error) {
        if (active) setErrorMessage(error.message);
      } finally {
        if (active) setPageLoading(false);
      }
    }

    loadVerification();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setErrorMessage('');

    if (!fullName.trim() || !idNumber.trim()) {
      setErrorMessage('Veuillez remplir tous les champs.');
      return;
    }

    if (!identityFile || !selfieFile) {
      setErrorMessage(
        'Veuillez sélectionner votre pièce d’identité et votre selfie.'
      );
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

      setVerification(result);
      setMessage(
        'Votre demande de vérification a été envoyée avec succès.'
      );

      setFullName('');
      setIdNumber('');
      setIdentityFile(null);
      setSelfieFile(null);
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

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-tag">
            BUSINESS CENTER INTERNATIONAL
          </span>
          <h1>Espace Vendeur</h1>
          <p>Gère ton activité commerciale sur BCI.</p>
        </div>

        <button onClick={onLogout} className="dashboard-button">
          <LogOut size={17} /> Déconnexion
        </button>
      </header>

      <section className="dashboard-welcome">
        <Store size={32} />
        <div>
          <h2>Bienvenue dans ton espace vendeur !</h2>
          <p>
            Prépare et développe ta boutique sur notre marketplace.
          </p>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-card">
          <PackagePlus size={25} />
          <h3>Ajouter un produit</h3>
          <p>Prépare tes produits pour les soumettre à validation.</p>
        </article>

        <article className="dashboard-card">
          <Boxes size={25} />
          <h3>Mes produits</h3>
          <p>Consulte les produits de ta boutique.</p>
        </article>

        <article className="dashboard-card">
          <Wallet size={25} />
          <h3>Mon portefeuille</h3>
          <p>Consulte ton solde et tes revenus.</p>
        </article>

        <article className="dashboard-card">
          <History size={25} />
          <h3>Historique</h3>
          <p>Retrouve tes ventes et tes demandes de retrait.</p>
        </article>

        <article className="dashboard-card">
          <ShieldCheck size={25} />
          <h3>Validation du compte</h3>
          <p>Soumets tes documents pour vérification.</p>
        </article>

        <article className="dashboard-card">
          <User size={25} />
          <h3>Mon profil</h3>
          <p>Gère les informations de ton activité.</p>
        </article>
      </section>

      <section className="dashboard-card seller-verification">
        <h2>
          <ShieldCheck size={24} /> Vérification de ton compte vendeur
        </h2>

        {pageLoading ? (
          <p>Chargement de ton statut...</p>
        ) : verification ? (
          <div>
            <p>
              Statut : <strong>
                {statusLabels[verification.status] ||
                  verification.status}
              </strong>
            </p>
            {verification.status === 'pending' && (
              <p>
                Ta demande est en cours d'examen par l'administration.
              </p>
            )}
            {verification.status === 'approved' && (
              <p>
                Félicitations ! Ton compte vendeur a été approuvé.
              </p>
            )}
            {verification.status === 'rejected' && (
              <p>
                Ta demande n'a pas été acceptée. Contacte
                l'administration pour connaître la raison.
              </p>
            )}
          </div>
        ) : (
          <p>
            Pour activer ton compte vendeur, complète le formulaire
            de vérification ci-dessous.
          </p>
        )}

        {(!verification ||
          verification.status === 'rejected') && (
          <form onSubmit={handleSubmit}>
            <label>Nom complet</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ton nom complet"
              required
            />

            <label>Type de pièce d'identité</label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value)}
            >
              <option value="national_id">
                Carte nationale d'identité
              </option>
              <option value="passport">Passeport</option>
              <option value="driving_license">
                Permis de conduire
              </option>
              <option value="other">Autre document officiel</option>
            </select>

            <label>Numéro de la pièce</label>
            <input
              type="text"
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              placeholder="Numéro du document"
              required
            />

            <label>
              <Upload size={17} /> Photo de la pièce d'identité
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setIdentityFile(e.target.files?.[0] || null)
              }
              required
            />

            <label>
              <FileCheck size={17} /> Photo selfie
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setSelfieFile(e.target.files?.[0] || null)
              }
              required
            />

            <p>
              Formats acceptés : JPG, PNG ou WEBP. Taille maximale :
              5 Mo par image.
            </p>

            <button
              type="submit"
              className="dashboard-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={17} /> Envoi en cours...
                </>
              ) : (
                'Envoyer ma demande de vérification'
              )}
            </button>
          </form>
        )}

        {message && <p role="status">{message}</p>}
        {errorMessage && (
          <p role="alert">{errorMessage}</p>
        )}
      </section>

      <button onClick={onBack} className="dashboard-back">
        <ArrowLeft size={17} /> Retour à l'accueil
      </button>

      <p className="dashboard-note">
        Les ventes, soldes et retraits seront activés après
        l'intégration du backend sécurisé et de Supabase.
      </p>
    </main>
  );
}
