<?php
require_once 'api/init.php';
$config = ms_ler_json('config');
?>
<!DOCTYPE html>
<html lang="pt-br" data-tema="<?php echo $config['tema_padrao'] ?? 'dark'; ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Máquina de Sorteios</title>
    
    <!-- Fontes e Ícones -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Spline+Sans:wght@300;400;600;700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">
    
    <!-- CSS Local -->
    <link rel="stylesheet" href="css/estilo.css">
    
    <!-- Bibliotecas Locais -->
    <script src="lib/paper-full.min.js"></script>
</head>
<body>
    <div class="bg-pattern"></div>
    <div class="blur-glow" style="top: 10%; left: 10%;"></div>
    <div class="blur-glow" style="bottom: 10%; right: 10%; background: hsla(var(--accent), 0.1);"></div>

    <!-- Header -->
    <header class="glass" style="padding: 0.5rem 1.5rem; display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 10px;">
            <span class="material-symbols-outlined" style="color: hsl(var(--primaria)); font-size: 1.8rem;">casino</span>
            <h1 style="font-size: 1.1rem; font-weight: 700; letter-spacing: -0.5px;">Máquina de Sorteios</h1>
        </div>
        <button id="btn-historico" class="glass" style="width: 35px; height: 35px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            <span class="material-symbols-outlined" style="font-size: 1.1rem;">history</span>
        </button>
    </header>

    <!-- Main Content (SPA Container) -->
    <main id="app-container" style="flex: 1; display: flex; flex-direction: column; align-items: center; padding: 10px 20px; max-width: 500px; margin: 0 auto; width: 100%; overflow-y: auto;">
        
        <!-- Tela de Sorteio -->
        <section id="view-draw" style="width: 100%; display: flex; flex-direction: column; align-items: center;">
            <div style="text-align: center; margin-bottom: 5px;">
                <span style="font-size: 0.65rem; font-weight: 700; color: hsla(var(--primaria), 0.7); text-transform: uppercase; letter-spacing: 2px;">Número Sorteado</span>
                <div class="slot-container" id="slots-sorteio">
                    <!-- Gerado dinamicamente via app.js -->
                </div>
            </div>

            <div class="roleta-container">
                <canvas id="roleta-canvas" resize></canvas>
                <div style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); z-index: 10;">
                    <svg width="40" height="50" viewBox="0 0 40 50">
                        <path d="M20 50L5 15C5 15 0 5 10 5H30C40 5 35 15 35 15L20 50Z" fill="hsl(var(--primaria))"></path>
                        <circle cx="20" cy="8" fill="white" r="4"></circle>
                    </svg>
                </div>
            </div>

            <p id="status-text" style="color: hsla(var(--primaria), 0.9); font-size: 0.85rem; font-weight: 500; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; text-align: center; min-height: 2.5em; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                Gire para o 1º dígito...
            </p>

            <div class="power-btn-container" style="margin-bottom: 5px;">
                <canvas id="power-canvas" resize></canvas>
                <button class="main-btn" id="power-trigger">
                    <span class="material-symbols-outlined">sync</span>
                </button>
            </div>
            
            <span style="font-size: 0.6rem; color: hsl(var(--texto-secundario)); margin-top: 5px; text-transform: uppercase; letter-spacing: 2px;">Segure para Sortear</span>
        </section>

        <!-- Tela de Configurações -->
        <section id="view-config" style="width: 100%; display: none; flex-direction: column; gap: 25px; padding-bottom: 40px;">
            <div style="text-align: center; margin-bottom: 10px;">
                <h2 style="font-size: 1.2rem; font-weight: 700;">Configurar Sorteio</h2>
            </div>

            <!-- Preview do Range -->
            <div class="glass" style="padding: 20px; border-radius: 20px; text-align: center;">
                <p style="font-size: 0.6rem; font-weight: 700; color: hsl(var(--texto-secundario)); text-transform: uppercase; letter-spacing: 1px;">Intervalo Total</p>
                <h1 id="config-range-preview" style="font-size: 2.5rem; font-weight: 700; margin: 10px 0;">000 <span style="color: hsl(var(--primaria));">—</span> 999</h1>
                <span id="config-possibilities" style="font-size: 0.7rem; background: hsla(var(--primaria), 0.1); color: hsl(var(--primaria)); padding: 4px 12px; border-radius: 20px;">1.000 Possibilidades</span>
            </div>

            <!-- Seleção de Dígitos -->
            <div>
                <p style="font-size: 0.8rem; color: hsl(var(--texto-secundario)); margin-bottom: 12px;">Número de Dígitos</p>
                <div class="digit-selector glass" style="display: flex; padding: 6px; border-radius: 30px; gap: 5px;">
                    <button class="digit-btn active" data-value="1">1</button>
                    <button class="digit-btn" data-value="2">2</button>
                    <button class="digit-btn" data-value="3">3</button>
                    <button class="digit-btn" data-value="4">4</button>
                    <button class="digit-btn" data-value="5">5</button>
                </div>
            </div>

            <!-- Seleção de Modo -->
            <div>
                <p style="font-size: 0.8rem; color: hsl(var(--texto-secundario)); margin-bottom: 12px;">Modo de Giro</p>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="mode-card glass active" data-mode="manual">
                        <span class="material-symbols-outlined">touch_app</span>
                        <div>
                            <strong>Manual</strong>
                            <p>Um a um</p>
                        </div>
                    </div>
                    <div class="mode-card glass" data-mode="auto">
                        <span class="material-symbols-outlined">hdr_auto</span>
                        <div>
                            <strong>Automático</strong>
                            <p>Fluxo contínuo</p>
                        </div>
                    </div>
                </div>
            </div>

            <button id="save-config" class="main-btn" style="position: static; width: 100%; height: 50px; border-radius: 15px; background: hsl(var(--primaria)); font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-top: 10px;">
                Salvar e Começar
            </button>
        </section>

    </main>

    <!-- Bottom Nav -->
    <nav class="glass" style="position: fixed; bottom: 0; left: 0; width: 100%; padding: 10px 0 25px 0; border-top: 1px solid rgba(255,255,255,0.05); z-index: 100;">
        <div style="display: flex; justify-content: space-around; align-items: center; max-width: 500px; margin: 0 auto; position: relative;">
            <button id="nav-draw" class="nav-item active" style="display: flex; flex-direction: column; align-items: center; gap: 4px; background: none; border: none; cursor: pointer; flex: 1;">
                <span class="material-symbols-outlined">casino</span>
                <span style="font-size: 0.6rem; font-weight: 700;">Sorteio</span>
            </button>

            <!-- Botão de Tema Central -->
            <button id="theme-toggle" class="glass" style="width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 1px solid hsla(var(--primaria), 0.2); cursor: pointer; background: hsla(var(--primaria), 0.1); color: hsl(var(--primaria));">
                <span class="material-symbols-outlined" style="font-size: 24px;">light_mode</span>
            </button>

            <button id="nav-config" class="nav-item" style="display: flex; flex-direction: column; align-items: center; gap: 4px; background: none; border: none; cursor: pointer; flex: 1;">
                <span class="material-symbols-outlined">settings</span>
                <span style="font-size: 0.6rem; font-weight: 700;">Config</span>
            </button>
        </div>
    </nav>

    <!-- JS Principal -->
    <script src="js/app.js"></script>
</body>
</html>
