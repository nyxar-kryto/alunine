<?php
/* Lecture : les données sont renvoyées avec les noms de champs attendus par app.js */
const PARCOURS = "LEFT JOIN parcours_academique p ON p.id_parcours=(SELECT MIN(id_parcours) FROM parcours_academique WHERE id_ancien=a.id_ancien)
 LEFT JOIN filiere f USING(id_filiere) LEFT JOIN promotion pr USING(id_promotion) LEFT JOIN diplome d USING(id_diplome)";

function comptes(?int $id = null): array {
  $rows = q("SELECT u.*, a.*, f.libelle_filiere, pr.annee_fin, d.libelle_diplome FROM utilisateur u
    JOIN ancien_etudiant a ON a.id_utilisateur=u.id_utilisateur ".PARCOURS.($id ? ' WHERE u.id_utilisateur=?' : '').' ORDER BY u.id_utilisateur', $id ? [$id] : [])->fetchAll();
  // les valeurs absentes (NULL en base) sont renvoyées vides : le frontend ne doit jamais afficher « null »
  $vide = fn(array $x) => array_map(fn($v) => $v ?? '', $x);
  return array_map(fn($r) => $vide([
    'id' => (string)$r['id_utilisateur'], 'nom' => $r['nom'], 'prenom' => $r['prenom'], 'ident' => $r['identifiant_permanent'], 'email' => $r['email'],
    'tel' => $r['telephone'], 'poste' => $r['poste'], 'entreprise' => $r['entreprise'], 'secteur' => $r['secteur_activite'], 'ville' => $r['ville'] ?? null,
    'comp' => $r['competences'], 'lien' => $r['lien_linkedin'] ?: $r['lien_portfolio'], 'mentor' => (bool)($r['mentor'] ?? 0),
    'filiere' => $r['libelle_filiere'], 'promo' => $r['annee_fin'], 'diplome' => $r['libelle_diplome'],
    'role' => $r['role'] === 'ADMINISTRATEUR' ? 'admin' : 'ancien', 'statut' => $r['statut_compte'], 'emailVerifie' => (bool)$r['email_verifie'], 'creeLe' => $r['date_creation'],
    'vis' => ['p' => (int)($r['visibilite_profil'] !== 'PRIVE'), 't' => (int)($r['visible_telephone'] ?? 0), 'm' => (int)($r['visible_email'] ?? 0)],
  ]), $rows);
}
function references(): array {
  return [
    'fil' => q('SELECT libelle_filiere FROM filiere ORDER BY id_filiere')->fetchAll(PDO::FETCH_COLUMN),
    'promo' => q('SELECT DISTINCT annee_fin FROM promotion ORDER BY annee_fin')->fetchAll(PDO::FETCH_COLUMN),
    'dip' => q('SELECT libelle_diplome FROM diplome ORDER BY id_diplome')->fetchAll(PDO::FETCH_COLUMN),
  ];
}
function etat(): array {
  $u = moi();
  $r = ['csrf' => $_SESSION['csrf'], 'ref' => references(), 'user' => null];
  if (!$u) return $r;                       // visiteur : aucune donnée personnelle
  $id = (int)$u['id'];
  $r['user'] = ['id' => (string)$id, 'role' => $u['role']];
  $r['users'] = $u['role'] === 'admin' ? comptes() : comptes($id);
  // Annuaire : profils validés et visibles ; coordonnées seulement si autorisées
  $r['alumni'] = array_map(fn($a) => [$a['prenom'].' '.$a['nom'], $a['filiere'], $a['promo'], $a['poste'] ?: 'Poste non renseigné', $a['entreprise'], $a['ville'],
      (int)$a['mentor'], $a['vis']['t'] ? $a['tel'] : '', $a['vis']['m'] ? $a['email'] : ''],
    array_values(array_filter(comptes(), fn($a) => $a['role'] === 'ancien' && $a['statut'] === 'ACTIF' && $a['vis']['p'])));
  $r['promos'] = q("SELECT f.libelle_filiere f, pr.annee_fin y, COUNT(DISTINCT a.id_ancien) n FROM parcours_academique p
    JOIN ancien_etudiant a USING(id_ancien) JOIN utilisateur u USING(id_utilisateur) JOIN filiere f USING(id_filiere) JOIN promotion pr USING(id_promotion)
    WHERE u.statut_compte='ACTIF' AND u.role='ANCIEN_ETUDIANT' GROUP BY f.libelle_filiere, pr.annee_fin ORDER BY pr.annee_fin")->fetchAll();
  $r['req'] = $r['log'] = [];
  $sql = 'SELECT id_demande id, id_utilisateur uid, type, message msg, statut, reponse rep FROM demande';
  $dem = ($u['role'] === 'admin' ? q("$sql ORDER BY id_demande DESC") : q("$sql WHERE id_utilisateur=? ORDER BY id_demande DESC", [$id]))->fetchAll();
  $r['req'] = array_map(fn($d) => ['id' => (string)$d['id'], 'uid' => (string)$d['uid']] + $d, $dem);
  $r['log'] = $u['role'] === 'admin' ? q('SELECT date_action t, action x FROM journal ORDER BY id_journal DESC LIMIT 50')->fetchAll() : [];
  return $r;
}
