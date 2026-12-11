# Saf’rane — boutique beauté

Ouvrir `index.html` dans un navigateur pour découvrir la boutique.

## Utilisation

- Ajouter des produits au panier, puis renseigner le nom et le numéro de téléphone pour préparer une commande.
- Après validation, utiliser le bouton WhatsApp ou email pour envoyer la commande à Saf’rane. Contact : **+223 68 00 66 66** · **safrane.cosmetic@gmail.com**. L’adresse email du client reste facultative.
- À la première visite, le formulaire d’inscription client s’ouvre automatiquement. Le prénom et le nom sont demandés ; le sexe est facultatif.
- Le mot de passe client doit contenir au moins 8 caractères et est stocké sous forme de hash PBKDF2 salé. Les anciens comptes sont convertis lors de leur prochaine connexion.

Les produits et les commandes sont stockés dans Supabase. Le panier et les comptes clients de démonstration restent enregistrés dans le navigateur ; l’espace admin utilise Supabase Auth. Le nom du client connecté s’affiche dans l’en-tête. Les commandes effectuées lorsque vous êtes connecté apparaissent dans **Mon compte**, avec leur statut et leur historique ; les commandes invitées restent possibles mais ne sont pas rattachées à un compte. Les anciennes commandes ne sont pas automatiquement associées.

## Configuration Supabase

1. Dans le tableau de bord Supabase, ouvrez **SQL Editor** et exécutez `supabase/admin-setup.sql`. Ce script crée les tables, les politiques RLS, les produits initiaux et attribue le rôle admin au compte `admin@safrane.com` déjà présent dans **Authentication → Users**.
2. Le site utilise l’URL du projet et sa clé publique `publishable` dans `app.js`. Ces valeurs sont prévues pour le navigateur. Ne placez jamais une clé `secret` ou `service_role` dans le site.
3. Ouvrez **Authentication → URL Configuration** et ajoutez l’URL de votre site aux URL autorisées. Pour tester localement, ajoutez aussi `http://127.0.0.1:5500/**`.
4. Lien **Espace administration** dans le pied de page : connectez-vous avec le compte Supabase admin pour gérer les produits, le stock et le statut des commandes. Après cette mise à jour, réexécutez le script SQL pour activer l’historique sécurisé côté client.

Les clients peuvent toujours commander sans compte. Les prix et le stock sont revérifiés dans une fonction SQL transactionnelle au moment de la commande ; les règles RLS réservent la gestion des produits et commandes aux administrateurs.

La liste complète des indicatifs et la validation des numéros utilisent `libphonenumber-js` chargé depuis jsDelivr ; une connexion Internet est nécessaire pour cette validation complète.

## Publication sur internet

Le site est statique : il n’a pas besoin d’étape de compilation. Pour le publier sur un hébergeur de sites statiques, utilise la racine du dépôt comme dossier de publication et laisse la commande de build vide.

Avant la mise en ligne :

- Exécute `supabase/admin-setup.sql` dans le SQL Editor de Supabase.
- Dans **Authentication → URL Configuration**, définis l’URL publique du site comme **Site URL** et ajoute-la aux URL autorisées.
- Garde la clé `publishable` dans `app.js` : elle est destinée au navigateur. N’utilise jamais une clé `secret` ou `service_role` côté client.
- Le site charge Supabase, les polices et la validation des téléphones depuis Internet ; ces services doivent rester accessibles.

Aucun fichier `.env` n’est requis pour ce déploiement statique. Le `.gitignore` évite qu’un éventuel fichier `.env` local soit ajouté au dépôt.