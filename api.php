<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) { http_response_code(503); echo json_encode(['error'=>'Сначала настройте database/config.php']); exit; }
$config = require $configFile;
try { $db = new PDO($config['dsn'], $config['user'], $config['password'], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]); }
catch (Throwable $e) { http_response_code(503); echo json_encode(['error'=>'Нет соединения с базой данных']); exit; }

function out(array $data, int $code=200): never { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
function input(): array { $v=json_decode(file_get_contents('php://input'),true); return is_array($v)?$v:$_POST; }
function user(): array { if(empty($_SESSION['user'])) out(['error'=>'Требуется авторизация'],401); return $_SESSION['user']; }
function admin(): array { $u=user(); if($u['role']!=='admin') out(['error'=>'Недостаточно прав'],403); return $u; }
function csrf(): void { $token=$_SERVER['HTTP_X_CSRF_TOKEN']??''; if(empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'],$token)) out(['error'=>'Ошибка проверки запроса'],403); }
$action=$_GET['action']??''; $method=$_SERVER['REQUEST_METHOD'];

if($action==='csrf' && $method==='GET'){ $_SESSION['csrf']=bin2hex(random_bytes(32)); out(['token'=>$_SESSION['csrf']]); }
if($action==='register' && $method==='POST'){
  $d=input(); $name=trim($d['name']??''); $org=trim($d['organization']??''); $email=strtolower(trim($d['email']??'')); $pass=(string)($d['password']??''); $type=($d['type']??'listener')==='speaker'?'speaker':'listener';
  if(mb_strlen($name)<3||mb_strlen($org)<2||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($pass)<8||empty($d['consent'])) out(['error'=>'Проверьте заполнение обязательных полей и согласие на обработку данных'],422);
  try{$q=$db->prepare('INSERT INTO users(full_name,organization,email,password_hash,participation_type,consent_at) VALUES(?,?,?,?,?,NOW())');$q->execute([$name,$org,$email,password_hash($pass,PASSWORD_DEFAULT),$type]);}
  catch(PDOException $e){out(['error'=>'Этот email уже зарегистрирован'],409);} out(['ok'=>true],201);
}
if($action==='login' && $method==='POST'){
  $d=input(); $q=$db->prepare('SELECT id,full_name,email,password_hash,role,participation_type,application_status FROM users WHERE email=?');$q->execute([strtolower(trim($d['email']??''))]);$u=$q->fetch();
  if(!$u||!password_verify((string)($d['password']??''),$u['password_hash'])) out(['error'=>'Неверный email или пароль'],401);
  session_regenerate_id(true); unset($u['password_hash']); $_SESSION['user']=$u; $_SESSION['csrf']=bin2hex(random_bytes(32)); out(['user'=>$u,'csrf'=>$_SESSION['csrf']]);
}
if($action==='logout' && $method==='POST'){csrf();$_SESSION=[];session_destroy();out(['ok'=>true]);}
if($action==='me' && $method==='GET'){out(['user'=>user(),'csrf'=>$_SESSION['csrf']??null]);}
if($action==='submit_thesis' && $method==='POST'){
  $u=user(); csrf(); $title=trim($_POST['title']??'');$authors=trim($_POST['authors']??'');$abstract=trim($_POST['abstract']??'');$keywords=trim($_POST['keywords']??'');
  if($title===''||mb_strlen($title)>120||$authors===''||str_word_count($abstract)<10||$keywords==='') out(['error'=>'Проверьте название, авторов, аннотацию и ключевые слова'],422);
  if(empty($_FILES['thesis'])||$_FILES['thesis']['error']!==UPLOAD_ERR_OK) out(['error'=>'Загрузите файл тезисов'],422);
  $f=$_FILES['thesis'];$ext=strtolower(pathinfo($f['name'],PATHINFO_EXTENSION));if(!in_array($ext,['pdf','docx'],true)||$f['size']>5*1024*1024) out(['error'=>'Разрешены PDF/DOCX до 5 МБ'],422);
  $dir=$config['upload_dir'];if(!is_dir($dir))mkdir($dir,0750,true);$stored=bin2hex(random_bytes(16)).'.'.$ext;if(!move_uploaded_file($f['tmp_name'],$dir.'/'.$stored))out(['error'=>'Не удалось сохранить файл'],500);
  $q=$db->prepare('INSERT INTO theses(user_id,title,authors,abstract,keywords,stored_file,original_filename) VALUES(?,?,?,?,?,?,?)');$q->execute([$u['id'],$title,$authors,$abstract,$keywords,$stored,basename($f['name'])]);out(['ok'=>true,'id'=>$db->lastInsertId()],201);
}
if($action==='my_data' && $method==='GET'){
  $u=user();$q=$db->prepare('SELECT id,title,authors,abstract,keywords,original_filename,status,created_at FROM theses WHERE user_id=? ORDER BY created_at DESC');$q->execute([$u['id']]);$t=$q->fetchAll();$m=$db->prepare('SELECT id,subject,body,message_type,read_at,created_at FROM messages WHERE recipient_id=? ORDER BY created_at DESC');$m->execute([$u['id']]);out(['theses'=>$t,'messages'=>$m->fetchAll()]);
}
if($action==='admin_participants' && $method==='GET'){
  admin();$q=$db->query('SELECT id,full_name,organization,email,participation_type,application_status,created_at FROM users WHERE role="participant" ORDER BY created_at DESC');out(['participants'=>$q->fetchAll()]);
}
if($action==='set_application_status' && $method==='POST'){
  admin();csrf();$d=input();$id=(int)($d['id']??0);$status=$d['status']??'';if(!in_array($status,['pending','confirmed','rejected'],true))out(['error'=>'Недопустимый статус'],422);
  $q=$db->prepare('UPDATE users SET application_status=? WHERE id=? AND role="participant"');$q->execute([$status,$id]);if(!$q->rowCount())out(['error'=>'Заявка не найдена'],404);out(['ok'=>true]);
}
if($action==='admin_set_thesis_status' && $method==='POST'){
  admin();csrf();$d=input();$id=(int)($d['id']??0);$status=$d['status']??'';if(!in_array($status,['submitted','accepted','rejected'],true))out(['error'=>'Недопустимый статус'],422);
  $q=$db->prepare('UPDATE theses SET status=? WHERE id=?');$q->execute([$status,$id]);if(!$q->rowCount())out(['error'=>'Тезисы не найдены'],404);$q=$db->prepare('SELECT user_id,title FROM theses WHERE id=?');$q->execute([$id]);$t=$q->fetch();$m=$db->prepare('INSERT INTO messages(recipient_id,subject,body,message_type) VALUES(?,?,?,"notice")');$m->execute([$t['user_id'],'Статус тезисов изменён','Статус работы «'.$t['title'].'»: '.$status]);out(['ok'=>true]);
}
if($action==='admin_send_message' && $method==='POST'){
  $a=admin();csrf();$d=input();$subject=trim($d['subject']??'');$body=trim($d['body']??'');$aud=$d['audience']??'all';if($subject===''||$body==='')out(['error'=>'Заполните тему и текст'],422);
  $where='role="participant"';if($aud==='confirmed')$where.=' AND application_status="confirmed"';if($aud==='speakers')$where.=' AND participation_type="speaker"';
  $q=$db->query('SELECT id,full_name FROM users WHERE '.$where);$rows=$q->fetchAll();$db->beginTransaction();try{$m=$db->prepare('INSERT INTO messages(recipient_id,subject,body,message_type) VALUES(?,?,?,?)');foreach($rows as $r){$personal=str_replace('{{name}}',$r['full_name'],$body);$m->execute([$r['id'],$subject,$personal,'mailing']);}$log=$db->prepare('INSERT INTO mailings(author_id,subject,body,audience,recipient_count,status) VALUES(?,?,?,?,?,"queued")');$log->execute([$a['id'],$subject,$body,$aud,count($rows)]);$db->commit();}catch(Throwable $e){$db->rollBack();out(['error'=>'Не удалось сохранить рассылку'],500);}out(['ok'=>true,'recipients'=>count($rows),'delivery'=>'internal_inbox']);
}
out(['error'=>'Неизвестный метод'],404);
