<?php
/* Usage (terminal) : php backend/creer_admin.php Nom Prenom email "MotDePasse"
   Crée l'administrateur, ou définit le mot de passe d'un administrateur existant (ex. admin@uiya.test). */
if (PHP_SAPI !== 'cli') exit;
require __DIR__.'/db.php';
[, $nom, $prenom, $email, $mdp] = $argv + [1 => '', '', '', ''];
$email = strtolower($email);
if (!$nom || !$prenom || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($mdp) < 8) exit("Usage : php creer_admin.php Nom Prenom email motdepasse(8+)\n");
db()->beginTransaction();
q("INSERT INTO utilisateur(email,mot_de_passe_hash,role,statut_compte,email_verifie) VALUES(?,?,'ADMINISTRATEUR','ACTIF',1)
   ON DUPLICATE KEY UPDATE mot_de_passe_hash=VALUES(mot_de_passe_hash), role='ADMINISTRATEUR', statut_compte='ACTIF'", [$email, password_hash($mdp, PASSWORD_DEFAULT)]);
$id = q('SELECT id_utilisateur FROM utilisateur WHERE email=?', [$email])->fetchColumn();
q('INSERT INTO ancien_etudiant(id_utilisateur,identifiant_permanent,nom,prenom) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE nom=VALUES(nom), prenom=VALUES(prenom)', [$id, "ADM-$id", $nom, $prenom]);
db()->commit();
echo "Administrateur prêt : $email\n";
