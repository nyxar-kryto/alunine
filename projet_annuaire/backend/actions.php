<?php
/* Inscription, connexion, profil, demandes */
function connexion(array $in) {
  $nom = champ($in, 'nom', 100, true); $prenom = champ($in, 'prenom', 100, true); $email = mb_strtolower(champ($in, 'email', 150, true));
  $u = q("SELECT u.*, (u.bloque_jusqua > NOW()) bloque, (a.nom=? AND a.prenom=?) identite FROM utilisateur u JOIN ancien_etudiant a USING(id_utilisateur) WHERE u.email=?", [$nom, $prenom, $email])->fetch();
  if (($u && $u['bloque']) || ($_SESSION['bloque'] ?? 0) > time()) fail('Trop de tentatives. Réessayez dans 15 minutes.', 429);
  $mdp = is_string($in['mdp'] ?? null) ? $in['mdp'] : '';
  if (!$u || !password_verify($mdp, $u['mot_de_passe_hash']) || !$u['identite']) {
    $_SESSION['echecs'] = ($_SESSION['echecs'] ?? 0) + 1;
    if ($_SESSION['echecs'] >= 5) { $_SESSION['bloque'] = time() + 900; $_SESSION['echecs'] = 0; }
    if ($u) q('UPDATE utilisateur SET bloque_jusqua=IF(echec_connexion>=4, NOW()+INTERVAL 15 MINUTE, NULL), echec_connexion=IF(echec_connexion>=4,0,echec_connexion+1) WHERE id_utilisateur=?', [$u['id_utilisateur']]);
    fail('Nom, prénom, adresse email ou mot de passe incorrect.', 401);
  }
  if ($u['statut_compte'] === 'EN_ATTENTE_VALIDATION') fail("Votre inscription est en attente de validation par l'administration.", 403);
  if ($u['statut_compte'] === 'REJETE') fail('Votre inscription a été rejetée. Motif : '.($u['motif_decision'] ?? '' ?: 'non précisé'), 403);
  if ($u['statut_compte'] === 'DESACTIVE') fail("Ce compte est désactivé. Contactez l'administration.", 403);
  q('UPDATE utilisateur SET echec_connexion=0, bloque_jusqua=NULL WHERE id_utilisateur=?', [$u['id_utilisateur']]);
  unset($_SESSION['echecs'], $_SESSION['bloque']);
  session_regenerate_id(true);
  $_SESSION['uid'] = $u['id_utilisateur'];
  return ['user' => ['id' => (string)$u['id_utilisateur'], 'role' => $u['role'] === 'ADMINISTRATEUR' ? 'admin' : 'ancien']];
}
function inscription(array $in) {
  $email = mb_strtolower(champ($in, 'email', 150, true));
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Adresse email invalide.');
  $mdp = is_string($in['mdp'] ?? null) ? $in['mdp'] : '';
  if (!preg_match('/^(?=.*[A-Z])(?=.*\d).{8,}$/', $mdp) || strlen($mdp) > 72) fail('Mot de passe : 8 à 72 caractères, avec une majuscule et un chiffre.');
  if (empty($in['consent'])) fail('Le consentement est obligatoire.');
  $ids = [];
  foreach ([['filiere', 'filiere', 'libelle_filiere'], ['promo', 'promotion', 'annee_fin'], ['diplome', 'diplome', 'libelle_diplome']] as [$k, $t, $col]) {
    $ids[$k] = q("SELECT id_$t FROM $t WHERE $col=? ORDER BY id_$t LIMIT 1", [champ($in, $k, 150, true)])->fetchColumn();
    if (!$ids[$k]) fail('Filière, promotion ou diplôme inconnu.');
  }
  $p = [mb_strtoupper(champ($in, 'ident', 50, true)), champ($in, 'nom', 100, true), champ($in, 'prenom', 100, true), champ($in, 'tel', 20, true),
    champ($in, 'poste', 100, true), champ($in, 'entreprise'), champ($in, 'secteur', 100, true)];
  $ville = champ($in, 'ville', 100);
  db()->beginTransaction();
  try {
    q("INSERT INTO utilisateur(email,mot_de_passe_hash,role) VALUES(?,?,'ANCIEN_ETUDIANT')", [$email, password_hash($mdp, PASSWORD_DEFAULT)]);
    $uid = db()->lastInsertId();
    q('INSERT INTO ancien_etudiant(id_utilisateur,identifiant_permanent,nom,prenom,telephone,poste,entreprise,secteur_activite) VALUES(?,?,?,?,?,?,?,?)', array_merge([$uid], $p));
    $aid = db()->lastInsertId();
    q('UPDATE ancien_etudiant SET ville=? WHERE id_ancien=?', [$ville, $aid]);
    q('INSERT INTO parcours_academique(id_ancien,id_filiere,id_promotion,id_diplome,annee_obtention) VALUES(?,?,?,?,?)', [$aid, $ids['filiere'], $ids['promo'], $ids['diplome'], (int)$in['promo']]);
    db()->commit();
  } catch (PDOException $e) {
    db()->rollBack();
    if ($e->getCode() === '23000') fail('Un compte existe déjà avec cet email ou cet identifiant permanent.', 409);
    throw $e;
  }
}
function profil(array $in) {
  $u = exiger();
  $lien = champ($in, 'lien', 255);
  if ($lien !== '' && !preg_match('#^https?://#i', $lien)) fail('Le lien doit commencer par https://');
  $li = stripos($lien, 'linkedin.') !== false;
  q('UPDATE ancien_etudiant SET telephone=?,poste=?,entreprise=?,secteur_activite=?,competences=?,lien_linkedin=?,lien_portfolio=? WHERE id_utilisateur=?',
    [champ($in, 'tel', 20), champ($in, 'poste', 100), champ($in, 'entreprise'), champ($in, 'secteur', 100), champ($in, 'comp', 2000), $li ? $lien : null, $li ? null : $lien, $u['id']]);
  q('UPDATE ancien_etudiant SET ville=?,mentor=? WHERE id_utilisateur=?', [champ($in, 'ville', 100), (int)!empty($in['mentor']), $u['id']]);
}
function visibilite(array $in) {
  $u = exiger();
  // PUBLIC (existant en base) est conservé ; le formulaire ne distingue que visible / masqué
  q("UPDATE ancien_etudiant SET visibilite_profil=IF(?=1, IF(visibilite_profil='PRIVE','MEMBRES',visibilite_profil), 'PRIVE') WHERE id_utilisateur=?", [(int)!empty($in['p']), $u['id']]);
  q('UPDATE ancien_etudiant SET visible_telephone=?,visible_email=? WHERE id_utilisateur=?', [(int)!empty($in['t']), (int)!empty($in['m']), $u['id']]);
}
function demande(array $in) {
  $u = exiger();
  $type = champ($in, 'type', 20, true);
  if (!in_array($type, ['rectification', 'suppression'], true)) fail('Type de demande invalide.');
  q('INSERT INTO demande(id_utilisateur,type,message) VALUES(?,?,?)', [$u['id'], $type, champ($in, 'msg', 2000, true)]);
}
