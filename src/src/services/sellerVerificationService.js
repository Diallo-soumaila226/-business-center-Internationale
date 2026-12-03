
import { supabase } from '../lib/supabase.js';

const VERIFICATIONS_TABLE = 'bci_seller_verifications';

// ==========================================
// 1. ENVOYER UNE DEMANDE DE VÉRIFICATION
// ==========================================

export async function submitSellerVerification({
  fullName,
  phone,
  email,
  address,
  identityPath,
  photoPath
}) {
  // Vérifier la connexion
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Vous devez être connecté.');
  }

  // Utiliser prioritairement l'e-mail du compte connecté
  const accountEmail = user.email?.trim().toLowerCase();

  if (!accountEmail) {
    throw new Error(
      'Aucune adresse e-mail associée à votre compte.'
    );
  }

  // Vérifier les informations obligatoires
  if (
    !fullName?.trim() ||
    !phone?.trim() ||
    !identityPath ||
    !photoPath
  ) {
    throw new Error(
      'Veuillez remplir votre nom, téléphone et fournir les deux documents.'
    );
  }

  // Vérifier le format de l'e-mail
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(accountEmail)) {
    throw new Error('Votre adresse e-mail est invalide.');
  }

  // Vérifier que les documents appartiennent
  // au dossier de l'utilisateur connecté.
  if (
    !identityPath.startsWith(`${user.id}/`) ||
    !photoPath.startsWith(`${user.id}/`)
  ) {
    throw new Error(
      'Chemin des documents invalide pour ce compte.'
    );
  }

  // Enregistrer la demande dans Supabase
  const { data, error } = await supabase.rpc(
    'bci_submit_seller_verification',
    {
      p_full_name: fullName.trim(),
      p_phone: phone.trim(),
      p_email: accountEmail,
      p_address: address?.trim() || null,
      p_identity_path: identityPath,
      p_photo_path: photoPath
    }
  );

  if (error) {
    console.error(
      'Erreur envoi vérification vendeur :',
      error
    );
    throw error;
  }

  return data;
}

// ==========================================
// 2. CONSULTER LE STATUT DU VENDEUR
// ==========================================

export async function getSellerVerificationStatus() {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Vous devez être connecté.');
  }

  const { data, error } = await supabase
    .from(VERIFICATIONS_TABLE)
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// ==========================================
// 3. CHARGER LES DEMANDES EN ATTENTE
// ==========================================

export async function listPendingVerifications() {
  const { data, error } = await supabase
    .from(VERIFICATIONS_TABLE)
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (error) {
    console.error(
      'Erreur chargement des demandes :',
      error
    );
    throw error;
  }

  return data || [];
}

// ==========================================
// 4. APPROUVER OU REFUSER UN VENDEUR
// ==========================================

export async function reviewSellerVerification(
  verificationId,
  status,
  rejectionReason = null
) {
  if (!verificationId) {
    throw new Error('Identifiant de demande manquant.');
  }

  if (!['approved', 'rejected'].includes(status)) {
    throw new Error('Décision invalide.');
  }

  if (
    status === 'rejected' &&
    !rejectionReason?.trim()
  ) {
    throw new Error(
      'Veuillez préciser le motif du rejet.'
    );
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Vous devez être connecté.');
  }

  // La fonction SQL doit vérifier le rôle founder/admin.
  const { data, error } = await supabase.rpc(
    'bci_review_seller_verification',
    {
      p_verification_id: verificationId,
      p_status: status
    }
  );

  if (error) {
    console.error(
      'Erreur décision vendeur :',
      error
    );
    throw error;
  }

  return data;
}
