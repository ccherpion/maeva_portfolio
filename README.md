# Maeva Gaudin — Portfolio
Site statique Astro. Installer Node 22.19 ou supérieur et lancer `npm ci`, puis `npm run dev` pour travailler ou `npm run build` pour générer `dist/`.

Pour Cloudflare Pages en chargement direct, déposer le dossier `dist/` ou l’archive `maeva-cloudflare-v14.zip`. GitHub est facultatif. Pour une intégration Git, utiliser `npm run build` et `dist` comme dossier de sortie.

Modifier les expériences dans Sveltia CMS ou dans `src/data/sections/`. Le visuel `public/editorial.jpg` est une illustration issue de la maquette. Remplacer le fichier et adapter sa description si nécessaire.

Le bouton Écrire ouvre la messagerie. Il figure dans la colonne de profil sur ordinateur et en pied de page sur mobile. Définir `PUBLIC_CONTACT_EMAIL` pour modifier sa destination ou laisser la valeur vide pour masquer le bouton. La balise noindex ne restreint pas l’accès à un lien d’aperçu.

Le site comporte trois pages. Pour voir les transitions, lancez `npm run dev` ou ouvrez le site hébergé dans un navigateur compatible avec les transitions entre documents. Si la préférence de mouvements réduits est activée, la navigation est immédiate. L’archive statique peut aussi être décompressée puis ouverte via `index.html`.

Les expériences du parcours affichent les logos des enseignes, conservés dans `public/marques/`. Les fichiers proviennent des sites de Karl Marc John, Des Petits Hauts, Jane de Boy, Bérénice, Kiwi, BMW et Crédit Agricole, de la Promenade Sainte-Catherine pour MOA, et de Wikimedia Commons pour Allianz, Camaïeu, Sephora et Superdry. Enjoy et Pinasse sont affichés par leur nom. La photo `public/merchandising.jpg` est une illustration éditoriale.

Les logos de formation proviennent du site de l’ISEG, du site de l’Agglo COBAS et d’un document du lycée de Grand Air publié sur la plateforme AJI. L’École Esthétique Française de Bordeaux est affichée par son nom.

## Administration avec Sveltia CMS

Ouvrir [l’administration du portfolio](https://maeva-portfolio.ccherpion.workers.dev/admin/). La connexion GitHub utilise le même service OAuth que cherpion.fr. Le compte doit disposer du droit d’écriture sur `ccherpion/maeva_portfolio`. Si Sveltia affiche « Votre domaine n’est pas autorisé à utiliser l’authentificateur », ouvrir les réglages du Worker `sveltia-cms-auth` dans Cloudflare. Dans `ALLOWED_DOMAINS`, conserver les domaines déjà présents et ajouter le nom d’hôte exact affiché dans le navigateur, séparé par une virgule. Saisir le nom d’hôte seul. Enregistrer et redéployer le Worker. En attendant, Sveltia propose la connexion avec un jeton GitHub limité au dépôt `maeva_portfolio` et doté du droit de lecture et d’écriture sur le contenu.

Le menu de gauche contient sept rubriques. Ouvrir la rubrique souhaitée, puis la fiche **Français** ou **Anglais**. Les coordonnées, les documents et les images partagés disposent de leur propre fiche.

- **Profil** regroupe la présentation et sa photo.
- **Parcours** sépare les expériences, les créations de boutiques avec le cas MOA, et les études et formations. Les listes de cartes peuvent être complétées et réordonnées.
- **Savoir-faire** sépare les compétences, savoir-être et outils de l’exemple de merchandising.
- **Identité, contact et CV** regroupe le portrait, les coordonnées, le métier, la localisation et les boutons. Le CV français est proposé sur le site anglais jusqu’à l’ajout d’un CV anglais.
- **Navigation et accessibilité**, **Référencement** et **Pied de page** donnent accès à leurs réglages et textes respectifs.

Les contenus sont enregistrés dans `src/data/sections/`. Les nouveaux médias sont enregistrés dans `public/uploads/`. Cloudflare Workers reconstruit le site après une mise à jour de `main`.

Le bouton EN/FR ouvre la page équivalente. Le bouton soleil/lune choisit le thème. Le choix du thème est conservé dans le navigateur.
