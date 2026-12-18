# Maeva Gaudin — Portfolio
Site statique Astro. Installer Node 22.19 ou supérieur et lancer `npm ci`, puis `npm run dev` pour travailler ou `npm run build` pour générer `dist/`.

Pour Cloudflare Pages en chargement direct, déposer le dossier `dist/` ou l’archive `maeva-cloudflare-v14.zip`. GitHub est facultatif. Pour une intégration Git, utiliser `npm run build` et `dist` comme dossier de sortie.

Modifier les expériences dans `src/components/Portfolio.astro`. Le visuel `public/editorial.jpg` est une illustration issue de la maquette. Remplacer le fichier et adapter sa description si nécessaire.

Le bouton Écrire ouvre la messagerie. Il figure dans la colonne de profil sur ordinateur et en pied de page sur mobile. Définir `PUBLIC_CONTACT_EMAIL` pour modifier sa destination ou laisser la valeur vide pour masquer le bouton. La balise noindex ne restreint pas l’accès à un lien d’aperçu.

Le site comporte trois pages. Pour voir les transitions, lancez `npm run dev` ou ouvrez le site hébergé dans un navigateur compatible avec les transitions entre documents. Si la préférence de mouvements réduits est activée, la navigation est immédiate. L’archive statique peut aussi être décompressée puis ouverte via `index.html`.

Les expériences du parcours affichent les logos des enseignes, conservés dans `public/marques/`. Les fichiers proviennent des sites de Karl Marc John, Des Petits Hauts, Jane de Boy, Bérénice, Kiwi, BMW et Crédit Agricole, de la Promenade Sainte-Catherine pour MOA, et de Wikimedia Commons pour Allianz, Camaïeu, Sephora et Superdry. Enjoy et Pinasse sont affichés par leur nom. La photo `public/merchandising.jpg` est une illustration éditoriale.

Les logos de formation proviennent du site de l’ISEG, du site de l’Agglo COBAS et d’un document du lycée de Grand Air publié sur la plateforme AJI. L’École Esthétique Française de Bordeaux est affichée par son nom.
