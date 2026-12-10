# Saf’rane — boutique beauté

Ouvrir `index.html` dans un navigateur pour découvrir la boutique.

## Utilisation

- Ajouter des produits au panier, puis renseigner le nom et le numéro de téléphone pour préparer une commande.
- Après validation, utiliser le bouton WhatsApp pour envoyer la commande à Saf’rane au **+223 68 00 66 66**. L’adresse email est facultative.
- À la première visite, le formulaire d’inscription client s’ouvre automatiquement. Le prénom et le nom sont demandés ; le sexe est facultatif.
- Le mot de passe client doit contenir au moins 8 caractères et est stocké sous forme de hash PBKDF2 salé. Les anciens comptes sont convertis lors de leur prochaine connexion.

Les produits de démonstration sont intégrés au site. Les données de compte et de panier sont enregistrées dans le navigateur et ne sont pas partagées entre appareils. La connexion client est une démonstration côté navigateur, pas un système sécurisé de production. Le hachage du mot de passe ne remplace pas une authentification côté serveur. Pour une boutique en ligne publique, il faudra un serveur avec authentification, stockage centralisé et gestion sécurisée des commandes.

La liste complète des indicatifs et la validation des numéros utilisent `libphonenumber-js` chargé depuis jsDelivr ; une connexion Internet est nécessaire pour cette validation complète.
