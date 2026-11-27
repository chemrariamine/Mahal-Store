# Store Jamla

Application complète de vente avec API Node.js/Express, MongoDB et Angular.

## Démarrage

1. Copier `.env.example` vers `.env` et adapter les secrets.
2. Démarrer MongoDB localement.
3. Installer les dépendances:
   ```powershell
   npm install
   npm --prefix frontend install
   npm run seed
   npm run dev
   npm run client
   ```

L'interface est accessible sur `http://localhost:4200` et l'API sur `http://localhost:3000`.

## Comptes de démonstration

- Administrateur: `admin@store.ma` / `admin123`
- Vendeur: `vendeur@store.ma` / `vendeur123`

## Sauvegarde chiffrée

Dans l'espace Administration, l'action **Créer une sauvegarde chiffrée** exporte MongoDB vers un fichier AES-256-GCM dans `backups/`. Gardez `ENCRYPTION_KEY` secret et hors du dépôt.
