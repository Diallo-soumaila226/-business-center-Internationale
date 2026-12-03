
import { supabase } from '../lib/supabase.js';

// Table principale des vérifications
const VERIFICATIONS_TABLE = 'bci_seller_verifications';

// Envoyer une demande de vérification vendeur
export async function submitSellerVerification({
  fullName,
  phone,
  address,
  identityPath,
  photoPath
}) {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Vous devez être connecté.');
  }

  if (!fullName || !phone || !identityPath || !photoPath) {
    throw new Error('Veuillez remplir les informations et fournir les deux documents.');
  }

  const { data, error } = await supabase.rpc(
    'bci_submit_seller_verification',
    {
      p_full_name: fullName.trim(),
      p_phone: phone.trim(),
      p_address: address?.trim() || null,
      p_identity_path: identityPath,
      p_photo_path: photoPath
    }
  );

  if (error) throw error;

  return data;
}

// Consulter le statut de sa demande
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

// Charger les demandes en attente pour l'administration
export async function listPendingVerifications() {
  const { data, error } = await supabase
    .from(VERIFICATIONS_TABLE)
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return data || [];
}

// Approuver ou refuser une demande
export async function reviewSellerVerification(
  verificationId,
  status
) {
  if (!verificationId) {
    throw new Error('Identifiant de demande manquant.');
  }

  if (!['approved', 'rejected'].includes(status)) {
    throw new Error('Décision invalide.');
  }

  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Vous devez être connecté.');
  }

  // La fonction SQL doit vérifier le rôle founder/admin
  // et effectuer la décision de manière sécurisée.
  const { data, error } = await supabase.rpc(
    'bci_review_seller_verification',
    {
      p_verification_id: verificationId,
      p_status: status
    }
  );

  if (error) throw error;

  return data;
}
