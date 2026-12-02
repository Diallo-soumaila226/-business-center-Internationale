
import { supabase } from '../lib/supabase.js';

const BUCKET = 'bci-seller-documents';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

function validateImage(file) {
  if (!file) {
    throw new Error('Veuillez sélectionner une image.');
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Format accepté : JPG, PNG ou WEBP.');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('La taille maximale autorisée est de 5 Mo.');
  }
}

async function getAuthenticatedUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  if (!user) throw new Error('Vous devez être connecté.');

  return user;
}

/**
 * Téléverser un document privé de vérification vendeur.
 * Retourne son chemin interne, jamais une URL publique.
 */
export async function uploadSellerDocument(file, documentType) {
  validateImage(file);

  if (!['identity', 'selfie'].includes(documentType)) {
    throw new Error('Type de document invalide.');
  }

  const user = await getAuthenticatedUser();

  const extension = file.type === 'image/jpeg'
    ? 'jpg'
    : file.type.split('/')[1];

  const filePath =
    `seller-verifications/${user.id}/` +
    `${documentType}-${Date.now()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  return data.path;
}

/**
 * Téléverser la pièce d'identité.
 */
export async function uploadIdentityDocument(file) {
  return uploadSellerDocument(file, 'identity');
}

/**
 * Téléverser le selfie.
 */
export async function uploadSellerSelfie(file) {
  return uploadSellerDocument(file, 'selfie');
}

/**
 * Générer un lien temporaire pour consulter un document privé.
 */
export async function getSellerDocumentUrl(filePath) {
  if (!filePath) {
    throw new Error('Chemin du document manquant.');
  }

  await getAuthenticatedUser();

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(filePath, 60);

  if (error) throw error;

  return data.signedUrl;
}
