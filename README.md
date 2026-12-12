# Le monde de lecture de Fadi

Une appli web gratuite pour lire n'importe quelle histoire en **arabe**, en **français** ou en **anglais**, de façon ludique, pensée pour un enfant de 11 ans.

## Ce qu'elle fait
- **Créer mon histoire** : on écrit quelques mots (des canards, un prince…) et une histoire originale est écrite pour lui (Pollinations, gratuit et sans clé, limité à une histoire toutes les 45 secondes environ). Si le service est occupé, un compte à rebours s'affiche et une histoire toute prête est proposée.
- **Trouver une histoire** : recherche dans les contes d'Andersen sur Wikisource (domaine public), avec leurs illustrations d'origine. Certains contes tristes ou effrayants sont exclus.
- **Livre 3D** : bouton « Livre » pour lire dans un livre en 3D (couverture, épaisseur des pages) dont la page se courbe vraiment quand on la tourne, à la souris ou au doigt. Fait maison en CSS 3D, sans bibliothèque, et le texte reste touchable mot par mot.
- Des dessins pour chaque page (Pollinations, mode `safe=true`, construit uniquement à partir des mots de l'histoire). Peut être coupé dans Réglages.
- Coller un texte, ouvrir un PDF/TXT, ou photographier des pages (lecture des photos avec Tesseract.js, directement dans le navigateur).
- La langue du texte est devinée toute seule.
- Lecture page par page avec **Précédent / Écouter / Suivant** (ou glisser le doigt, ou les flèches du clavier).
- Trois gros boutons **العربية · Français · English** pour lire et écouter l'histoire dans la langue voulue.
- Lecture à voix haute avec les voix de l'appareil (Web Speech API), qui tourne les pages toute seule.
- Une image automatique pour chaque page (décor + emojis des personnages et objets de l'histoire).
- Toucher un mot : on l'entend, et on peut le traduire dans les 3 langues puis l'ajouter à son dico.
- Mots trésors, quiz « trouve le mot qui manque », XP, niveaux, badges, jours de suite, jeu « Défi mots ».

## 100 % gratuit
Aucune clé API, aucun serveur. Tout est dans `index.html`.
- Traduction : traducteur intégré de Chrome quand il est disponible, sinon Google Traduction (accès gratuit sans clé), sinon l'API gratuite MyMemory. Chaque réponse est vérifiée (par exemple, une traduction en arabe doit être en lettres arabes), sinon le service suivant est essayé. MyMemory : environ 5 000 caractères par jour, 50 000 avec un e-mail dans Réglages. Chaque chapitre n'est traduit qu'une fois puis gardé.
- Photos : Tesseract.js. PDF : pdf.js.
- La progression est enregistrée dans le navigateur (localStorage).

## Sécurité
Les sujets et les textes créés passent par une liste de mots interdits ; les consignes demandent une histoire gentille, sans violence ni peur.

## Mise en ligne
GitHub Pages, depuis la branche `main`, dossier racine.

## Voix
Si une langue n'a pas de voix : Windows, Paramètres > Heure et langue > Langue (ajouter la langue avec sa voix). Android : Paramètres > Synthèse vocale. iPhone/Mac : Accessibilité > Contenu énoncé > Voix.
