<?php
/**
 * MachSorte - Inicializador Central
 * Padrão SendZap: Portabilidade e Segurança
 */

// Evitar acesso direto
if (basename($_SERVER['PHP_SELF']) == 'init.php') {
    die('Acesso negado.');
}

// Configurações de Caminhos
define('MS_ROOT', dirname(__DIR__));
define('MS_API', MS_ROOT . DIRECTORY_SEPARATOR . 'api');
define('MS_DADOS', MS_ROOT . DIRECTORY_SEPARATOR . 'dados');

// Timezone
date_default_timezone_set('America/Fortaleza');

/**
 * Lê um arquivo JSON e retorna como array.
 */
function ms_ler_json($nome_arquivo) {
    $caminho = MS_DADOS . DIRECTORY_SEPARATOR . $nome_arquivo . '.json';
    if (!file_exists($caminho)) {
        return [];
    }
    $conteudo = file_get_contents($caminho);
    return json_decode($conteudo, true) ?: [];
}

/**
 * Grava um array em formato JSON.
 */
function ms_gravar_json($nome_arquivo, $dados) {
    $caminho = MS_DADOS . DIRECTORY_SEPARATOR . $nome_arquivo . '.json';
    $conteudo = json_encode($dados, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return file_put_contents($caminho, $conteudo);
}

// Inicializa configurações padrão se não existirem
if (!file_exists(MS_DADOS . '/config.json')) {
    ms_gravar_json('config', [
        'nome_app' => 'MachSorte',
        'digitos_padrao' => 3,
        'tema_padrao' => 'dark',
        'modo_sorteio' => 'manual'
    ]);
}
