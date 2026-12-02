
import { supabase } from '../lib/supabase.js';

/**
 * Soumettre une demande de vérification vendeur.
 * La fonction Supabase sécurisée traite l'enregistrement.
 */
export async function submitSellerVerification({
  fullName,
  idType,
  idNumber,
  idPhotoPath,
  selfiePath,
}) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('Vous devez être connecté.');

  const { data, error } = await supabase.rpc(
    'bci_submit_seller_verification',
    {
      p_full_name: fullName,
      p_id_type: idType,
      p_id_number: idNumber,
      p_id_photo_path: idPhotoPath,
      p_selfie_path: selfiePath,
    }
  );

  if (error) throw error;
  return data;
}

/**
 * Récupérer le statut de vérification du vendeur connecté.
 */
export async function getSellerVerificationStatus() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('Vous devez être connecté.');

  const { data, error } = await supabase
    .from('bci_seller_verifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) throw error;

  return data?.[0] ?? null;
}

/**
 * Lister les demandes en attente.
 * Réservé aux administrateurs autorisés par les politiques RLS.
 */
export async function listPendingVerifications() {
  const { data, error } = await supabase
    .from('bci_seller_verifications')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/**
 * Examiner une demande de vérification.
 * L'accès doit être limité aux administrateurs autorisés.
 */
export async function reviewSellerVerification(
  verificationId,
  status,
  reviewerId
) {
  const allowedStatuses = ['approved', 'rejected'];

  if (!allowedStatuses.includes(status)) {
    throw new Error('Statut de vérification invalide.');
  }

  if (!verificationId || !reviewerId) {
    throw new Error('Informations de validation manquantes.');
  }

  const { data, error } = await supabase
    .from('bci_seller_verifications')
    .update({
      status,
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', verificationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
