# SF SOUMAFÊ — site vitrine 3D (maquette)

Ouvrir le site en local : dans ce dossier, lancer
  python3 -m http.server 8000
puis ouvrir http://localhost:8000/ dans Chrome, Edge ou Safari.
(Un double-clic sur index.html ne suffit pas : le logo 3D a besoin d'un petit serveur.)

Avant la mise en ligne :
- retirer <meta name="robots" content="noindex"> et la mention « Maquette » du pied de page ;
- vérifier l'adresse direction@soumafe.ci (le formulaire ouvre un e-mail prérempli vers elle) ;
- confirmer les chiffres clés (30/60/90 jours, 2 à 4 semaines, 12 indicateurs) ;
- ajouter mentions légales et page de confidentialité ;
- tester sur un vrai téléphone.

Déploiement Render : site statique (render.yaml), aucune commande de build, dossier publié = racine du dépôt.
