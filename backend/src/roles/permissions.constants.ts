// Liste des permissions disponibles dans NexaERP.
export const AVAILABLE_PERMISSIONS = [
  // Utilisateurs
  { code: 'users.read', description: 'Consulter les utilisateurs', module: 'users' },
  { code: 'users.create', description: 'Créer des utilisateurs', module: 'users' },
  { code: 'users.update', description: 'Modifier des utilisateurs', module: 'users' },
  { code: 'users.delete', description: 'Supprimer des utilisateurs', module: 'users' },

  // Rôles
  { code: 'roles.read', description: 'Consulter les rôles', module: 'roles' },
  { code: 'roles.create', description: 'Créer des rôles', module: 'roles' },
  { code: 'roles.update', description: 'Modifier des rôles', module: 'roles' },
  { code: 'roles.delete', description: 'Supprimer des rôles', module: 'roles' },

  // Entreprises
  {
    code: 'companies.kyc.manage',
    description: 'Déposer et remplacer les documents KYC',
    module: 'companies',
  },

  // Clients
  { code: 'clients.read', description: 'Consulter les clients', module: 'clients' },
  { code: 'clients.create', description: 'Créer des clients', module: 'clients' },
  { code: 'clients.update', description: 'Modifier des clients', module: 'clients' },
  { code: 'clients.delete', description: 'Supprimer des clients', module: 'clients' },

  // Fournisseurs
  { code: 'fournisseurs.read', description: 'Consulter les fournisseurs', module: 'fournisseurs' },
  { code: 'fournisseurs.create', description: 'Créer des fournisseurs', module: 'fournisseurs' },
  { code: 'fournisseurs.update', description: 'Modifier des fournisseurs', module: 'fournisseurs' },
  { code: 'fournisseurs.delete', description: 'Supprimer des fournisseurs', module: 'fournisseurs' },

  // Catégories
  { code: 'categories.read', description: 'Consulter les catégories', module: 'categories' },
  { code: 'categories.create', description: 'Créer des catégories', module: 'categories' },
  { code: 'categories.update', description: 'Modifier des catégories', module: 'categories' },
  { code: 'categories.delete', description: 'Supprimer des catégories', module: 'categories' },

  // Produits
  { code: 'products.read', description: 'Consulter les produits', module: 'products' },
  { code: 'products.create', description: 'Créer des produits', module: 'products' },
  { code: 'products.update', description: 'Modifier des produits', module: 'products' },
  { code: 'products.delete', description: 'Supprimer des produits', module: 'products' },

  // Achats
  { code: 'achats.read', description: 'Consulter les achats', module: 'achats' },
  { code: 'achats.create', description: 'Créer des achats', module: 'achats' },
  { code: 'achats.update', description: 'Réceptionner et annuler les achats', module: 'achats' },
  
    // Stock
  { code: 'stock.read', description: 'Consulter le stock et les mouvements', module: 'stock' },
  { code: 'stock.create', description: 'Créer un stock', module: 'stock' },
  { code: 'stock.movement.create', description: 'Enregistrer un mouvement de stock', module: 'stock' },

  // Ventes
  { code: 'ventes.read', description: 'Consulter les ventes', module: 'ventes' },
  { code: 'ventes.create', description: 'Créer des ventes', module: 'ventes' },
  { code: 'ventes.cancel', description: 'Annuler les ventes', module: 'ventes' },
] as const;

export type PermissionCode =
  (typeof AVAILABLE_PERMISSIONS)[number]['code'];