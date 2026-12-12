<?php
/* Fonctions réservées à l'administrateur (contrôle côté serveur) */
function tables(): array { return ['utilisateur', 'filiere', 'promotion', 'diplome', 'ancien_etudiant', 'parcours_academique', 'demande', 'journal']; }

function nom_de($id): string { return (string)q("SELECT CONCAT(prenom,' ',nom) FROM ancien_etudiant WHERE id_utilisateur=?", [$id])->fetchColumn(); }

function compte(array $in) {               // accepter, rejeter, désactiver, réactiver
  $a = exiger('admin');
  $id = (int)($in['id'] ?? 0); $op = champ($in, 'op', 5, true); $motif = champ($in, 'motif', 500);
  $regles = ['ok' => ['EN_ATTENTE_VALIDATION', 'ACTIF', 'Inscription acceptée'], 'no' => ['EN_ATTENTE_VALIDATION', 'REJETE', 'Inscription rejetée'],
             'off' => ['ACTIF', 'DESACTIVE', 'Compte désactivé'], 'on' => ['DESACTIVE', 'ACTIF', 'Compte réactivé']];
  if (!isset($regles[$op])) fail('Action inconnue.');
  if ($op === 'no' && $motif === '') fail('Indiquez le motif du rejet.');
  [$de, $vers, $txt] = $regles[$op];
  $n = q("UPDATE utilisateur SET statut_compte=?, motif_decision=?, date_decision=NOW(), id_admin_decision=? WHERE id_utilisateur=? AND statut_compte=? AND role<>'ADMINISTRATEUR'", [$vers, $motif ?: null, $a['id'], $id, $de])->rowCount();
  if (!$n) fail('Ce compte ne peut pas être modifié.', 409);
  journal($a['id'], "$txt : ".nom_de($id));
}
function supprimer_compte(int $id) {       // parcours, fiche et demandes partent en cascade (clés étrangères)
  q("DELETE FROM utilisateur WHERE id_utilisateur=? AND role<>'ADMINISTRATEUR'", [$id]);
}
function traiter(array $in) {              // demandes de rectification / suppression
  $a = exiger('admin');
  $id = (int)($in['id'] ?? 0); $ok = !empty($in['ok']); $rep = champ($in, 'rep', 500);
  if (!$ok && $rep === '') fail('Indiquez le motif du refus.');
  $d = q("SELECT * FROM demande WHERE id_demande=? AND statut='EN_ATTENTE'", [$id])->fetch();
  if (!$d) fail('Demande introuvable.', 404);
  journal($a['id'], ($ok ? 'Demande acceptée : ' : 'Demande refusée : ').nom_de($d['id_utilisateur'])." ({$d['type']})");
  q('UPDATE demande SET statut=?, reponse=? WHERE id_demande=?', [$ok ? 'ACCEPTEE' : 'REFUSEE', $rep, $id]);
  if ($ok && $d['type'] === 'suppression') supprimer_compte((int)$d['id_utilisateur']);
}
function reference(array $in) {            // ajout / suppression : filières, promotions, diplômes
  $a = exiger('admin');
  $map = ['fil' => ['filiere', 'libelle_filiere'], 'promo' => ['promotion', 'annee_fin'], 'dip' => ['diplome', 'libelle_diplome']];
  $k = champ($in, 'k', 5, true); $v = champ($in, 'v', 150, true);
  if (!isset($map[$k])) fail('Liste inconnue.');
  [$t, $col] = $map[$k];
  $existe = q("SELECT COUNT(*) FROM $t WHERE $col=?", [$v])->fetchColumn();
  if (!empty($in['suppr'])) {
    if (q("SELECT COUNT(DISTINCT $col) FROM $t")->fetchColumn() <= 1) fail('Conservez au moins un élément');
    try { q("DELETE FROM $t WHERE $col=?", [$v]); }
    catch (PDOException $e) { if ($e->getCode() === '23000') fail('Suppression impossible : élément utilisé par un compte'); throw $e; }
    journal($a['id'], "Suppression ($k) : $v");
    return;
  }
  if ($existe) fail('Déjà enregistré');
  if ($k === 'promo') {
    if (!ctype_digit($v) || $v < 1990 || $v > 2100) fail('Entrez une année valide');
    q('INSERT INTO promotion(annee_debut,annee_fin,libelle_promotion) VALUES(?,?,?)', [$v - 3, $v, 'Promotion '.($v - 3).'-'.$v]);
  } elseif ($k === 'dip') {
    $niv = preg_match('/^(Licence|Master|BTS)/iu', $v, $m) ? ucfirst(mb_strtolower($m[1])) : 'Autre';
    q('INSERT INTO diplome(libelle_diplome,niveau) VALUES(?,?)', [$v, $niv === 'Bts' ? 'BTS' : $niv]);
  } else q('INSERT INTO filiere(libelle_filiere) VALUES(?)', [$v]);
  journal($a['id'], "Ajout ($k) : $v");
}
function sauvegarde() {
  $a = exiger('admin');
  $d = ['v' => 2, 'date' => date('c'), 'tables' => []];
  foreach (tables() as $t) $d['tables'][$t] = q("SELECT * FROM $t")->fetchAll();
  journal($a['id'], 'Sauvegarde générée');
  return ['sauvegarde' => json_encode($d, JSON_UNESCAPED_UNICODE)];
}
function restauration(array $in) {         // remplace toutes les données, en une seule transaction
  exiger('admin');
  $d = json_decode((string)($in['data'] ?? ''), true);
  $admins = array_filter($d['tables']['utilisateur'] ?? [], fn($u) => ($u['role'] ?? '') === 'ADMINISTRATEUR' && ($u['statut_compte'] ?? '') === 'ACTIF');
  if (!$admins || array_diff(tables(), array_keys($d['tables'])) ) fail('Sauvegarde incomplète ou invalide');
  db()->beginTransaction();
  try {
    foreach (array_reverse(tables()) as $t) q("DELETE FROM $t");
    foreach (tables() as $t) {
      $cols = q("SHOW COLUMNS FROM $t")->fetchAll(PDO::FETCH_COLUMN);   // liste blanche des colonnes
      foreach ($d['tables'][$t] as $row) {
        $r = array_intersect_key($row, array_flip($cols));
        q("INSERT INTO $t (".implode(',', array_keys($r)).') VALUES ('.implode(',', array_fill(0, count($r), '?')).')', array_values($r));
      }
    }
    db()->commit();
  } catch (Throwable $e) { db()->rollBack(); fail('Restauration impossible : données incohérentes.'); }
  $_SESSION = [];
}
