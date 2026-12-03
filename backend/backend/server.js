
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));

app.use(cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
    : true,
  credentials: true
}));

// Vérification des variables secrètes du serveur.
const requiredEnv = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY'
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`Variable manquante : ${key}`);
    process.exit(1);
  }
}

// IMPORTANT : la clé SERVICE ROLE reste uniquement sur le serveur.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

const PRODUCTS_TABLE = 'bci_marketplace_products';
const ROLES_TABLE = 'bci_user_roles';

// --------------------------------------------------
// OUTILS
// --------------------------------------------------

function sendError(res, error, status = 500) {
  console.error(error);
  return res.status(status).json({
    success: false,
    message: error?.message || 'Une erreur est survenue.'
  });
}

function getToken(req) {
  const authorization = req.headers.authorization || '';

  if (!authorization.startsWith('Bearer ')) {
    return null;
  }

  return authorization.substring(7);
}

// --------------------------------------------------
// AUTHENTIFICATION SUPABASE
// --------------------------------------------------

async function requireAuth(req, res, next) {
  try {
    const token = getToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Connexion nécessaire.'
      });
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: 'Session invalide. Veuillez vous reconnecter.'
      });
    }

    req.user = data.user;
    req.accessToken = token;

    next();
  } catch (error) {
    return sendError(res, error, 401);
  }
}

// --------------------------------------------------
// RÔLES CLIENT / VENDEUR / FONDATEUR
// --------------------------------------------------

async function getOrCreateRole(user) {
  // Chercher le rôle déjà enregistré.
  const { data: existing, error: searchError } = await supabase
    .from(ROLES_TABLE)
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (searchError) throw searchError;

  if (existing?.role) {
    return existing.role;
  }

  // L'utilisateur peut demander un compte vendeur ou client.
  // Cette information ne peut JAMAIS donner le rôle fondateur.
  const requestedRole =
    user.user_metadata?.requested_role === 'seller'
      ? 'seller'
      : 'customer';

  const { error: insertError } = await supabase
    .from(ROLES_TABLE)
    .insert({
      user_id: user.id,
      role: requestedRole
    });

  if (insertError) {
    // Gérer le cas où une autre requête a créé le rôle entre-temps.
    const { data: retry, error: retryError } = await supabase
      .from(ROLES_TABLE)
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (retryError || !retry?.role) {
      throw insertError;
    }

    return retry.role;
  }

  return requestedRole;
}

async function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const role = await getOrCreateRole(req.user);

      if (!allowedRoles.includes(role)) {
        return res.status(403).json({
          success: false,
          message: 'Vous ne disposez pas des autorisations nécessaires.'
        });
      }

      req.userRole = role;
      next();
    } catch (error) {
      return sendError(res, error);
    }
  };
}

// --------------------------------------------------
// SANTÉ DE L'API
// --------------------------------------------------

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'Business Center International API',
    status: 'online'
  });
});

// --------------------------------------------------
// INFORMATIONS DU COMPTE CONNECTÉ
// --------------------------------------------------

app.get('/api/me', requireAuth, async (req, res) => {
  try {
    const role = await getOrCreateRole(req.user);

    res.json({
      success: true,
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.user_metadata?.nom || ''
      },
      role
    });
  } catch (error) {
    return sendError(res, error);
  }
});

// --------------------------------------------------
// BOUTIQUE GÉNÉRALE
// Produits du fondateur et des vendeurs.
// --------------------------------------------------

app.get('/api/products', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from(PRODUCTS_TABLE)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: data?.length || 0,
      products: data || []
    });
  } catch (error) {
    return sendError(res, error);
  }
});

// --------------------------------------------------
// PRODUITS DU VENDEUR CONNECTÉ
// --------------------------------------------------

app.get(
  '/api/seller/products',
  requireAuth,
  requireRole('seller', 'founder'),
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .select('*')
        .eq('user_id', req.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.json({
        success: true,
        products: data || []
      });
    } catch (error) {
      return sendError(res, error);
    }
  }
);

// --------------------------------------------------
// PUBLIER UN PRODUIT
// --------------------------------------------------

app.post(
  '/api/seller/products',
  requireAuth,
  requireRole('seller', 'founder'),
  async (req, res) => {
    try {
      const {
        name,
        title,
        description,
        price,
        category,
        image_url
      } = req.body;

      const productName = String(name || title || '').trim();
      const productDescription = String(description || '').trim();
      const productCategory = String(category || '').trim();
      const productPrice = Number(price);

      if (!productName || !productDescription || !productCategory) {
        return res.status(400).json({
          success: false,
          message: 'Le nom, la description et la catégorie sont obligatoires.'
        });
      }

      if (!Number.isFinite(productPrice) || productPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Le prix du produit est invalide.'
        });
      }

      const product = {
        user_id: req.user.id,
        name: productName,
        description: productDescription,
        price: productPrice,
        category: productCategory,
        image_url: image_url || null,
        status: 'published'
      };

      const { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .insert(product)
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Produit publié.',
        product: data
      });
    } catch (error) {
      return sendError(res, error);
    }
  }
);

// --------------------------------------------------
// MODIFIER SON PRODUIT
// --------------------------------------------------

app.patch(
  '/api/seller/products/:id',
  requireAuth,
  requireRole('seller', 'founder'),
  async (req, res) => {
    try {
      const allowedFields = [
        'name',
        'description',
        'price',
        'category',
        'image_url'
      ];

      const updates = {};

      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Aucune modification reçue.'
        });
      }

      if (updates.price !== undefined) {
        updates.price = Number(updates.price);

        if (!Number.isFinite(updates.price) || updates.price <= 0) {
          return res.status(400).json({
            success: false,
            message: 'Prix invalide.'
          });
        }
      }

      const { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .update(updates)
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        message: 'Produit modifié.',
        product: data
      });
    } catch (error) {
      return sendError(res, error);
    }
  }
);

// --------------------------------------------------
// SUPPRIMER SON PRODUIT
// --------------------------------------------------

app.delete(
  '/api/seller/products/:id',
  requireAuth,
  requireRole('seller', 'founder'),
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from(PRODUCTS_TABLE)
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select();

      if (error) throw error;

      if (!data?.length) {
        return res.status(404).json({
          success: false,
          message: 'Produit introuvable ou accès refusé.'
        });
      }

      res.json({
        success: true,
        message: 'Produit supprimé.'
      });
    } catch (error) {
      return sendError(res, error);
    }
  }
);

// --------------------------------------------------
// DÉMARRAGE DU SERVEUR
// --------------------------------------------------

app.listen(PORT, () => {
  console.log(`BCI API démarrée sur le port ${PORT}`);
});
