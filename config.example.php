<?php
// Скопируйте в config.php и задайте собственные параметры подключения.
return [
  'dsn' => 'mysql:host=127.0.0.1;dbname=digital_environment;charset=utf8mb4',
  'user' => 'conference_user',
  'password' => 'CHANGE_ME',
  'upload_dir' => dirname(__DIR__) . '/storage/uploads',
];
