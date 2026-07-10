<?php
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/functions.php';

requireRole(['super_admin', 'editor']);

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_FILES['imagem'])) {
    jsonResponse(['success' => false, 'message' => 'Nenhuma imagem enviada.'], 400);
}

// pasta de destino: jogadores | premios | galeria
$pasta = $_POST['pasta'] ?? '';
$pastasPermitidas = ['jogadores', 'premios', 'galeria'];

if (!in_array($pasta, $pastasPermitidas, true)) {
    jsonResponse(['success' => false, 'message' => 'Pasta de destino invalida.'], 400);
}

$file = $_FILES['imagem'];
$extensoesPermitidas = ['jpg', 'jpeg', 'png', 'webp'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, $extensoesPermitidas, true)) {
    jsonResponse(['success' => false, 'message' => 'Formato de imagem nao permitido.'], 400);
}

if ($file['size'] > 5 * 1024 * 1024) {
    jsonResponse(['success' => false, 'message' => 'Imagem excede 5MB.'], 400);
}

$nomeFinal = uniqid('img_') . '.' . $ext;
$destino = __DIR__ . '/../uploads/' . $pasta . '/' . $nomeFinal;

if (!move_uploaded_file($file['tmp_name'], $destino)) {
    jsonResponse(['success' => false, 'message' => 'Falha ao guardar a imagem.'], 500);
}

// Calcula a base do site dinamicamente (funciona tanto na raiz do dominio
// como numa subpasta, ex: localhost/amfc/ ou dominio.com/clube/)
$baseDir = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME']))), '/');

jsonResponse(['success' => true, 'caminho' => $baseDir . '/uploads/' . $pasta . '/' . $nomeFinal]);
