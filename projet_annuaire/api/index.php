<?php
/* Point d'entrée unique : api/index.php?action=... */
foreach (['db', 'helpers', 'lecture', 'actions', 'admin'] as $f) require __DIR__."/../backend/$f.php";
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try {
  demarrer_session();
  $action = $_GET['action'] ?? '';
  if ($action === 'etat') { echo json_encode(etat()); exit; }
  $routes = ['connexion', 'inscription', 'profil', 'visibilite', 'demande', 'compte', 'traiter', 'reference', 'sauvegarde', 'restauration', 'deconnexion'];
  if (!in_array($action, $routes, true)) fail('Action inconnue.', 404);
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Méthode non autorisée.', 405);
  if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) fail('Session expirée : rechargez la page.', 419);
  $in = json_decode(file_get_contents('php://input'), true);
  if (!is_array($in)) $in = [];
  if ($action === 'deconnexion') { $_SESSION = []; session_destroy(); $res = []; }
  else $res = $action === 'sauvegarde' ? sauvegarde() : $action($in);
  echo json_encode(['ok' => true] + ($res ?? []));
} catch (Erreur $e) {
  http_response_code($e->getCode());
  echo json_encode(['ok' => false, 'erreur' => $e->getMessage()]);
} catch (Throwable $e) {
  error_log($e);                           // détail dans les journaux du serveur uniquement
  http_response_code(500);
  echo json_encode(['ok' => false, 'erreur' => 'Erreur serveur. Vérifiez la base de données.']);
}
