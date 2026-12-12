<?php
class Erreur extends Exception {}
function fail(string $m, int $code = 400) { throw new Erreur($m, $code); }
function demarrer_session() {
  ini_set('session.use_strict_mode', '1');
  session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']), 'path' => '/']);
  session_start();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
/* Champ texte validé : longueur maximale et caractère obligatoire */
function champ(array $in, string $k, int $max = 150, bool $requis = false): string {
  $v = isset($in[$k]) && is_scalar($in[$k]) ? trim((string)$in[$k]) : '';
  if ($requis && $v === '') fail('Veuillez remplir les champs obligatoires.');
  if (mb_strlen($v) > $max) fail("Un champ dépasse la longueur autorisée ($max caractères).");
  return $v;
}
/* Utilisateur connecté, relu en base à chaque requête (un compte désactivé perd l'accès) */
function moi(): ?array {
  if (empty($_SESSION['uid'])) return null;
  $u = q("SELECT id_utilisateur id, role FROM utilisateur WHERE id_utilisateur=? AND statut_compte='ACTIF'", [$_SESSION['uid']])->fetch();
  return $u ? ['id' => $u['id'], 'role' => $u['role'] === 'ADMINISTRATEUR' ? 'admin' : 'ancien'] : null;
}
function exiger(string $role = ''): array {
  $u = moi();
  if (!$u) fail('Veuillez vous connecter.', 401);
  if ($role && $u['role'] !== $role) fail('Accès refusé.', 403);
  return $u;
}
function journal(int $uid, string $a) { q('INSERT INTO journal(id_utilisateur,action) VALUES(?,?)', [$uid, mb_substr($a, 0, 300)]); }
