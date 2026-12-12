<?php
// Réglages par défaut de XAMPP. En production : variables d'environnement ou config.local.php.
if (is_file(__DIR__.'/config.local.php')) return require __DIR__.'/config.local.php';
return [
  'host' => getenv('DB_HOST') ?: '127.0.0.1',
  'name' => getenv('DB_NAME') ?: 'annuaire_uiya',
  'user' => getenv('DB_USER') ?: 'root',
  'pass' => getenv('DB_PASS') ?: '',
];
