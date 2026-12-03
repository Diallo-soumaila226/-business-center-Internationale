import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createClient } from '@supabase/supabase-js';

const app = express();
const PORT = process.env.PORT || 10000;

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  FRONTEND_URL,
  CHARIOW_CHECKOUT_URL
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Configuration Supabase manquante.');
}

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

app.use(helmet());

app.use(cors({
  origin: FRONTEND_URL
    ? [FRONTEND_URL]
    : false,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));

// --------------------------------------------------
// OUTILS
// --------------------------------------------------

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message
  });
}

function isValidId(id) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

// --------------------------------------------------
// AUTHENTIFICATION SUPABASE
// --------------------------------------------------

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ')
      ? header.slice(7)
      : null;

    if (!token) {
      return sendError(res, 401, 'Connexion nécessaire.');
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return sendError(res, 401, 'Session invalide ou expirée.');
    }

    req.user = data.user;
    next();
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Erreur d’authentification.');
  }
}

// --------------------------------------------------
// RÔLES : FONDATEUR / VENDEUR
// --------------------------------------------------

async function getUserRole(userId) {
  const { data, error } = await supabase
    .from('bci_user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;

  return data?.role || 'customer';
}

async function requireFounder(req, res, next) {
  try {
    const role = await getUserRole(req.user.id);

    if (role !== 'founder') {
      return sendError(res, 403, 'Accès réservé au fondateur.');
    }

    next();
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Impossible de vérifier le rôle.');
  }
}

async function requireSeller(req, res, next) {
  try {
    const role = await getUserRole(req.user.id);

    if (!['seller', 'founder'].includes(role)) {
      return sendError(res, 403, 'Espace réservé aux vendeurs.');
    }

    req.userRole = role;
    next();
  } catch (error) {
    console.error(error);
    return sendError(res, 500, 'Impossible de vérifier le rôle.');
  }
}

// --------------------------------------------------
// ACCUEIL ET SANTÉ DE L'API
// --------------------------------------------------

app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'Business Center International API',
    version: '1.0.0'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    service: 'BCI API'
  });
});

// --------------------------------------------------
// COMPTE CONNECTÉ
// --------------------------------------------------

app.get('/api/me', requireAuth, async (req, res) => {
  try {
    const role = await getUserRole(req.user.id);

    res.json({
      success: true,
      user: {
        id: req.user.id,
        email: req.user.email,
        role
      }
    });
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Impossible de charger le compte.');
  }
});

// --------------------------------------------------
// PRODUITS : CATALOGUE PUBLIC
// --------------------------------------------------

app.get('/api/products', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = supabase
      .from('bci_marketplace_products')
      .select('*', { count: 'exact' })
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (req.query.category) {
      query = query.eq('category', String(req.query.category));
    }

    if (req.query.search) {
      const search = String(req.query.search).trim().replace(/[,%()]/g, '');
      if (search) {
        query = query.ilike('name', `%${search}%`);
      }
    }

    const { data, error, count } = await query;

    if (error) throw error;

    res.json({
      success: true,
      products: data || [],
      pagination: {
        page,
        limit,
        total: count || 0
      }
    });
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Impossible de charger les produits.');
  }
});

// --------------------------------------------------
// PRODUIT : DÉTAIL
// --------------------------------------------------

app.get('/api/products/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 400, 'Identifiant invalide.');
    }

    const { data, error } = await supabase
      .from('bci_marketplace_products')
      .select('*')
      .eq('id', req.params.id)
      .eq('status', 'active')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return sendError(res, 404, 'Produit introuvable.');
    }

    res.json({ success: true, product: data });
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Erreur de chargement du produit.');
  }
});

// --------------------------------------------------
// VENDEUR : MES PRODUITS
// --------------------------------------------------

app.get(
  '/api/seller/products',
  requireAuth,
  requireSeller,
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('bci_marketplace_products')
        .select('*')
        .eq('seller_id', req.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.json({
        success: true,
        products: data || []
      });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de charger vos produits.');
    }
  }
);

// --------------------------------------------------
// VENDEUR : PUBLIER UN PRODUIT
// --------------------------------------------------

app.post(
  '/api/seller/products',
  requireAuth,
  requireSeller,
  async (req, res) => {
    try {
      const {
        name,
        description,
        category,
        price,
        image_url,
        product_type
      } = req.body;

      if (
        !name?.trim() ||
        !category?.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0
      ) {
        return sendError(
          res,
          400,
          'Nom, catégorie et prix valide obligatoires.'
        );
      }

      const { data, error } = await supabase
        .from('bci_marketplace_products')
        .insert({
          seller_id: req.user.id,
          name: name.trim(),
          description: description?.trim() || '',
          category: category.trim(),
          price: Number(price),
          image_url: image_url || null,
          product_type: product_type || 'digital',
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Produit envoyé pour validation.',
        product: data
      });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de publier le produit.');
    }
  }
);

// --------------------------------------------------
// VENDEUR : MODIFIER SON PRODUIT
// --------------------------------------------------

app.patch(
  '/api/seller/products/:id',
  requireAuth,
  requireSeller,
  async (req, res) => {
    try {
      const id = req.params.id;

      if (!isValidId(id)) {
        return sendError(res, 400, 'Identifiant invalide.');
      }

      const allowed = [
        'name',
        'description',
        'category',
        'price',
        'image_url',
        'product_type'
      ];

      const updates = {};

      for (const key of allowed) {
        if (req.body[key] !== undefined) {
          updates[key] = req.body[key];
        }
      }

      if (Object.keys(updates).length === 0) {
        return sendError(res, 400, 'Aucune modification fournie.');
      }

      if (updates.price !== undefined) {
        updates.price = Number(updates.price);

        if (!Number.isFinite(updates.price) || updates.price <= 0) {
          return sendError(res, 400, 'Prix invalide.');
        }
      }

      const { data, error } = await supabase
        .from('bci_marketplace_products')
        .update({
          ...updates,
          status: 'pending',
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('seller_id', req.user.id)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        return sendError(res, 404, 'Produit introuvable.');
      }

      res.json({
        success: true,
        message: 'Modification envoyée pour validation.',
        product: data
      });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de modifier le produit.');
    }
  }
);

// --------------------------------------------------
// FONDATEUR : TOUS LES PRODUITS
// --------------------------------------------------

app.get(
  '/api/founder/products',
  requireAuth,
  requireFounder,
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('bci_marketplace_products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.json({ success: true, products: data || [] });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de charger les produits.');
    }
  }
);

// --------------------------------------------------
// FONDATEUR : VALIDER OU REJETER UN PRODUIT
// --------------------------------------------------

app.patch(
  '/api/founder/products/:id/status',
  requireAuth,
  requireFounder,
  async (req, res) => {
    try {
      const id = req.params.id;
      const { status } = req.body;

      if (!isValidId(id)) {
        return sendError(res, 400, 'Identifiant invalide.');
      }

      if (!['active', 'rejected', 'pending'].includes(status)) {
        return sendError(res, 400, 'Statut invalide.');
      }

      const { data, error } = await supabase
        .from('bci_marketplace_products')
        .update({
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        message: 'Statut du produit mis à jour.',
        product: data
      });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de modifier le statut.');
    }
  }
);

// --------------------------------------------------
// CLIENT : CRÉER UNE COMMANDE
// --------------------------------------------------

app.post('/api/orders', requireAuth, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!isValidId(product_id)) {
      return sendError(res, 400, 'Produit invalide.');
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      return sendError(res, 400, 'Quantité invalide.');
    }

    const { data: product, error: productError } = await supabase
      .from('bci_marketplace_products')
      .select('id, name, price, seller_id, status')
      .eq('id', product_id)
      .eq('status', 'active')
      .single();

    if (productError || !product) {
      return sendError(res, 404, 'Produit indisponible.');
    }

    const total = Number(product.price) * qty;

    const { data: order, error } = await supabase
      .from('bci_marketplace_orders')
      .insert({
        customer_id: req.user.id,
        seller_id: product.seller_id,
        product_id: product.id,
        product_name: product.name,
        quantity: qty,
        unit_price: Number(product.price),
        total_amount: total,
        status: 'pending',
        payment_provider: 'chariow'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Commande créée. Le paiement reste à effectuer.',
      order,
      checkout_url: CHARIOW_CHECKOUT_URL || null
    });
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Impossible de créer la commande.');
  }
});

// --------------------------------------------------
// CLIENT : MES COMMANDES
// --------------------------------------------------

app.get('/api/orders/my', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bci_marketplace_orders')
      .select('*')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({ success: true, orders: data || [] });
  } catch (error) {
    console.error(error);
    sendError(res, 500, 'Impossible de charger les commandes.');
  }
});

// --------------------------------------------------
// FONDATEUR : TOUTES LES COMMANDES
// --------------------------------------------------

app.get(
  '/api/founder/orders',
  requireAuth,
  requireFounder,
  async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('bci_marketplace_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.json({ success: true, orders: data || [] });
    } catch (error) {
      console.error(error);
      sendError(res, 500, 'Impossible de charger les commandes.');
    }
  }
);

// --------------------------------------------------
// ROUTE INCONNUE
// --------------------------------------------------

app.use((req, res) => {
  sendError(res, 404, 'Route API introuvable.');
});

// --------------------------------------------------
// ERREURS
// --------------------------------------------------

app.use((error, req, res, next) => {
  console.error(error);
  sendError(res, 500, 'Erreur interne du serveur.');
});

app.listen(PORT, () => {
  console.log(`BCI API démarrée sur le port ${PORT}`);
});
