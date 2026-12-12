# Le monde de lecture de Fadi

Une appli web gratuite pour lire n'importe quelle histoire en **arabe**, en **français** ou en **anglais**, de façon ludique, pensée pour un enfant de 11 ans.

## Ce qu'elle fait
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
- Traduction : traducteur intégré de Chrome quand il est disponible, sinon l'API gratuite MyMemory (environ 5 000 caractères par jour, 50 000 si on ajoute un e-mail dans Réglages). Chaque chapitre n'est traduit qu'une fois puis gardé.
- Photos : Tesseract.js. PDF : pdf.js.
- La progression est enregistrée dans le navigateur (localStorage).

## Mise en ligne
GitHub Pages, depuis la branche `main`, dossier racine.

## Voix
Si une langue n'a pas de voix : Windows, Paramètres > Heure et langue > Langue (ajouter la langue avec sa voix). Android : Paramètres > Synthèse vocale. iPhone/Mac : Accessibilité > Contenu énoncé > Voix.
