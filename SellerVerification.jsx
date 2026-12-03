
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

const styles = {
  page: {
    maxWidth: '850px',
    margin: '0 auto',
    padding: '24px 16px',
    color: '#f8fafc'
  },
  card: {
    background: '#111827',
    border: '1px solid #263449',
    borderRadius: '16px',
    padding: '22px',
    marginBottom: '20px'
  },
  title: {
    fontSize: '24px',
    fontWeight: '800',
    marginBottom: '10px'
  },
  description: {
    color: '#aab7c8',
    lineHeight: '1.6',
    fontSize: '14px'
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#e5e7eb'
  },
  input: {
    width: '100%',
    padding: '13px',
    borderRadius: '9px',
    border: '1px solid #37465d',
    background: '#0b1220',
    color: '#ffffff',
    marginBottom: '18px',
    boxSizing: 'border-box',
    fontSize: '15px'
  },
  fileBox: {
    border: '1px dashed #64748b',
    borderRadius: '12px',
    padding: '18px',
    background: '#0b1220',
    marginBottom: '18px'
  },
  button: {
    width: '100%',
    border: 'none',
    borderRadius: '10px',
    padding: '15px',
    background: '#d6a83e',
    color: '#111827',
    fontWeight: '800',
    fontSize: '15px',
    cursor: 'pointer'
  },
  message: {
    padding: '13px',
    borderRadius: '9px',
    marginBottom: '16px',
    lineHeight: '1.5',
    fontSize: '14px'
  }
};

function getStatusInfo(status) {
  switch (status) {
    case 'pending':
      return {
        label: 'Demande en attente',
        description: 'Votre dossier a été envoyé. Notre équipe doit encore le vérifier.',
        color: '#fbbf24',
        Icon: Clock
      };

    case 'approved':
      return {
        label: 'Vendeur approuvé',
        description: 'Félicitations ! Votre demande de vérification a été approuvée.',
        color: '#34d399',
        Icon: CheckCircle
      };

    case 'rejected':
      return {
        label: 'Demande refusée',
        description: 'Votre demande n’a pas été acceptée. Consultez le motif indiqué ci-dessous.',
        color: '#f87171',
        Icon: XCircle
      };

    default:
      return {
        label: 'Aucune demande',
        description: 'Vous pouvez commencer votre vérification vendeur.',
        color: '#cbd5e1',
        Icon: ShieldCheck
      };
  }
}

export default function SellerVerification() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [identityFile, setIdentityFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);

  const [verification, setVerification] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadVerificationStatus() {
    setLoading(true);
    setError('');

    try {
      const result = await getSellerVerificationStatus();
      setVerification(result || null);
    } catch (err) {
      console.error('Chargement du statut impossible :', err);
      setError(
        err.message || 'Impossible de récupérer votre statut de vérification.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVerificationStatus();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!fullName.trim() || !phone.trim()) {
      setError('Veuillez renseigner votre nom complet et votre téléphone.');
      return;
    }

    if (!identityFile || !selfieFile) {
      setError('Veuillez sélectionner votre pièce d’identité et votre selfie.');
      return;
    }

    if (
      verification?.status === 'pending' ||
      verification?.status === 'approved'
    ) {
      setError('Vous avez déjà une demande en cours ou une vérification approuvée.');
      return;
    }

    setSubmitting(true);

    try {
      // 1. Envoyer la pièce d'identité dans le stockage privé.
      const identityPath = await uploadIdentityDocument(identityFile);

      // 2. Envoyer le selfie dans le stockage privé.
      const photoPath = await uploadSellerSelfie(selfieFile);

      // 3. Envoyer les cinq paramètres à la fonction SQL.
      await submitSellerVerification({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        identityPath,
        photoPath
      });

      setSuccess(
        'Votre demande de vérification a été envoyée avec succès.'
      );

      setIdentityFile(null);
      setSelfieFile(null);

      await loadVerificationStatus();

    } catch (err) {
      console.error('Erreur de vérification vendeur :', err);

      setError(
        err.message || 'Une erreur est survenue pendant l’envoi de votre demande.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const statusInfo = getStatusInfo(verification?.status);
  const StatusIcon = statusInfo.Icon;

  const alreadySubmitted =
    verification?.status === 'pending' ||
    verification?.status === 'approved';

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <Loader2 size={30} />
          <p>Chargement de votre vérification...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <ShieldCheck size={34} color="#d6a83e" />

          <div>
            <h1 style={styles.title}>
              Vérification vendeur
            </h1>

            <p style={styles.description}>
              Confirmez votre identité pour accéder aux fonctionnalités
              de vendeur de Business Center International.
            </p>
          </div>
        </div>
      </div>

      {/* STATUT DE LA DEMANDE */}
      <div
        style={{
          ...styles.card,
          borderColor: statusInfo.color
        }}
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <StatusIcon size={30} color={statusInfo.color} />

          <div>
            <h2 style={{ fontSize: '18px', margin: '0 0 7px' }}>
              {statusInfo.label}
            </h2>

            <p style={styles.description}>
              {statusInfo.description}
            </p>
          </div>
        </div>

        {verification?.rejection_reason && (
          <div style={{
            ...styles.message,
            background: '#3b171c',
            color: '#fecaca',
            marginTop: '15px'
          }}>
            <strong>Motif du refus :</strong>
            <p>{verification.rejection_reason}</p>
          </div>
        )}

        <button
          type="button"
          onClick={loadVerificationStatus}
          style={{
            ...styles.button,
            marginTop: '12px',
            background: '#263449',
            color: '#ffffff'
          }}
        >
          <RefreshCw size={16} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Actualiser le statut
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div style={{
          ...styles.message,
          background: '#451a1a',
          color: '#fecaca'
        }}>
          <AlertCircle size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          {error}
        </div>
      )}

      {success && (
        <div style={{
          ...styles.message,
          background: '#123526',
          color: '#bbf7d0'
        }}>
          <CheckCircle size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          {success}
        </div>
      )}

      {/* FORMULAIRE */}
      {!alreadySubmitted && (
        <form onSubmit={handleSubmit}>
          <div style={styles.card}>
            <h2 style={{ fontSize: '19px', marginBottom: '20px' }}>
              Informations personnelles
            </h2>

            <label style={styles.label}>
              Nom complet *
            </label>

            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Votre nom et prénom"
              required
              style={styles.input}
            />

            <label style={styles.label}>
              Numéro de téléphone *
            </label>

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+226 XX XX XX XX"
              required
              style={styles.input}
            />

            <label style={styles.label}>
              Adresse
            </label>

            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ville, quartier, pays"
              style={styles.input}
            />
          </div>

          <div style={styles.card}>
            <h2 style={{ fontSize: '19px', marginBottom: '12px' }}>
              Documents de vérification
            </h2>

            <p style={styles.description}>
              Les documents sont enregistrés dans un espace privé.
              Formats acceptés : JPG, PNG et WEBP. Taille maximale : 5 Mo par image.
            </p>

            <div style={styles.fileBox}>
              <label style={styles.label}>
                <FileText
                  size={19}
                  style={{ verticalAlign: 'middle', marginRight: '8px' }}
                />
                Pièce d'identité *
              </label>

              <p style={styles.description}>
                Sélectionnez une photo lisible de votre pièce d'identité.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) =>
                  setIdentityFile(e.target.files?.[0] || null)
                }
                style={{ width: '100%', color: '#ffffff' }}
              />

              {identityFile && (
                <p style={{ color: '#34d399', fontSize: '13px' }}>
                  Fichier sélectionné : {identityFile.name}
                </p>
              )}
            </div>

            <div style={styles.fileBox}>
              <label style={styles.label}>
                <Camera
                  size={19}
                  style={{ verticalAlign: 'middle', marginRight: '8px' }}
                />
                Votre selfie *
              </label>

              <p style={styles.description}>
                Sélectionnez une photo récente de votre visage.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) =>
                  setSelfieFile(e.target.files?.[0] || null)
                }
                style={{ width: '100%', color: '#ffffff' }}
              />

              {selfieFile && (
                <p style={{ color: '#34d399', fontSize: '13px' }}>
                  Fichier sélectionné : {selfieFile.name}
                </p>
              )}
            </div>

            <div style={{
              ...styles.message,
              background: '#172438',
              color: '#cbd5e1'
            }}>
              <Lock size={17} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Vos documents sont confidentiels et doivent être accessibles
              uniquement aux personnes autorisées.
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                ...styles.button,
                opacity: submitting ? 0.65 : 1,
                cursor: submitting ? 'not-allowed' : 'pointer'
              }}
            >
              {submitting ? (
                <>
                  <Loader2
                    size={18}
                    style={{
                      verticalAlign: 'middle',
                      marginRight: '8px'
                    }}
                  />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Upload
                    size={18}
                    style={{
                      verticalAlign: 'middle',
                      marginRight: '8px'
                    }}
                  />
                  Envoyer ma demande de vérification
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
