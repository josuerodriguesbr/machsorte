/**
 * MachSorte - Lógica de Frontend
 * Uso de PaperJS para animações 60fps
 */

document.addEventListener('DOMContentLoaded', () => {
    // Estado Global (Detectar se é modo módulo via URL)
    const urlParams = new URLSearchParams(window.location.search);
    const paramDigitos = parseInt(urlParams.get('digitos'));
    const paramTema = urlParams.get('tema'); // 'dark' ou 'light'

    const estado = {
        digitCount: paramDigitos || 3,
        tempResult: [],
        forca: 0, // 0 a 100
        isPressing: false,
        isAutoCharging: false,
        isDrawing: false,
        isModule: !!paramDigitos, // É módulo se os dígitos foram impostos
        config: {
            modo: 'manual',
            tema: (paramTema === 'light' || paramTema === 'dark') ? paramTema : 'dark'
        }
    };

    // Inicializar PaperJS no Canvas de Força
    paper.setup(document.getElementById('power-canvas'));

    // Desenhar Medidor de Força
    const center = paper.view.center.subtract(new paper.Point(paper.view.center.x, paper.view.center.y)).add(new paper.Point(60, 60));
    const radius = 46;

    // Fundo do círculo
    const bgCircle = new paper.Path.Circle(center, radius);
    bgCircle.strokeColor = 'rgba(255,255,255,0.05)';
    bgCircle.strokeWidth = 2;

    // Caminho do progresso
    const progressPath = new paper.Path.Arc({
        from: [60, 60 - radius],
        through: [60 + radius, 60],
        to: [60, 60 + radius]
    });
    // Vamos usar um círculo completo e controlar o dashArray ou visibilidade
    const activeCircle = new paper.Path.Circle(center, radius);
    activeCircle.strokeColor = '#7c3aed';
    activeCircle.strokeWidth = 4;
    activeCircle.strokeCap = 'round';
    activeCircle.shadowColor = 'rgba(124, 58, 237, 0.6)';
    activeCircle.shadowBlur = 10;

    // Medindo o comprimento total para o efeito de dash
    const totalLength = activeCircle.length;
    activeCircle.dashArray = [0, totalLength];

    // --- Lógica da Roleta (PaperJS) ---
    const roletaScope = new paper.PaperScope();
    roletaScope.setup(document.getElementById('roleta-canvas'));

    let viewCenter, wheelGroup;
    const radiusRoleta = 130;
    const numSegmentos = 10;
    const anguloPasso = 360 / numSegmentos;

    const coresRoletaClara = [
        '#C0392B', // 0
        '#8E44AD', // 1
        '#16A085', // 2
        '#F1C40F', // 3
        '#9B59B6', // 4
        '#2980B9', // 5
        '#E74C3C', // 6
        '#2ECC71', // 7
        '#E67E22', // 8
        '#27AE60'  // 9
    ];

    function desenharRoleta() {
        roletaScope.project.activeLayer.removeChildren();

        viewCenter = roletaScope.view.center;
        wheelGroup = new roletaScope.Group();
        wheelGroup.applyMatrix = false;

        for (let i = 0; i < numSegmentos; i++) {
            const anguloInicio = (i * anguloPasso) + 270 - (anguloPasso / 2);
            const anguloFim = anguloInicio + anguloPasso;
            const anguloMeio = anguloInicio + (anguloPasso / 2);

            const fatia = new roletaScope.Path();

            // Cor da fatia baseada no tema
            if (estado.config.tema === 'light') {
                fatia.fillColor = coresRoletaClara[i];
            } else {
                fatia.fillColor = (i % 2 === 0) ? '#2d1b24' : '#3a242f';
            }

            fatia.strokeColor = 'rgba(255,255,255,0.2)';
            fatia.strokeWidth = 1;

            fatia.add(viewCenter);
            const p1 = viewCenter.add(new roletaScope.Point({ length: radiusRoleta, angle: anguloInicio }));
            const p2 = viewCenter.add(new roletaScope.Point({ length: radiusRoleta, angle: anguloFim }));
            const pMeio = viewCenter.add(new roletaScope.Point({ length: radiusRoleta, angle: anguloMeio }));

            fatia.add(p1);
            fatia.arcTo(pMeio, p2);
            fatia.closed = true;

            const posTexto = viewCenter.add(new roletaScope.Point({ length: radiusRoleta * 0.7, angle: anguloMeio }));
            const texto = new roletaScope.PointText(posTexto);
            texto.content = i.toString();
            texto.fillColor = 'white';
            texto.fontSize = 28;
            texto.fontWeight = 'bold';
            texto.justification = 'center';
            texto.rotate(anguloMeio + 90);

            wheelGroup.addChild(fatia);
            wheelGroup.addChild(texto);
        }

        const hub = new roletaScope.Path.Circle(viewCenter, 30);
        hub.fillColor = {
            gradient: { stops: [['#ec1392', 0.1], ['#5a0b3a', 1]], radial: true },
            origin: viewCenter, destination: viewCenter.add(new roletaScope.Point(30, 0))
        };
        hub.shadowColor = 'rgba(236, 19, 146, 0.6)';
        hub.shadowBlur = 15;
    }

    desenharRoleta();

    let wheelVelocity = 0;
    let isSpinning = false;

    roletaScope.view.onFrame = (event) => {
        if (isSpinning && wheelGroup) {
            wheelGroup.rotation += wheelVelocity;
            wheelVelocity *= 0.985;
            if (wheelVelocity < 0.1) {
                isSpinning = false;
                wheelVelocity = 0;
                finalizarGiro();
            }
        }
    };

    function dispararSorteio() {
        if (isSpinning || estado.tempResult.length >= estado.digitCount) return;

        // --- NOVA FÍSICA DE GIRO ---
        // 1. Base aleatória alta (mínimo de 3 a 5 voltas completas)
        const baseVoltas = 15 + (Math.random() * 20);

        // 2. Impacto real da força (0 a 100) -> 0 a 40 de velocidade adicional
        const impulsoForca = (estado.forca / 100) * 40;

        // 3. Fator de "Caos" aleatório para quebrar padrões
        const caos = Math.random() * 15;

        wheelVelocity = baseVoltas + impulsoForca + caos;

        isSpinning = true;
        estado.forca = 0;
        document.getElementById('status-text').innerText = "Sorteando...";
    }

    function finalizarGiro() {
        let rotacaoFinal = wheelGroup.rotation % 360;
        if (rotacaoFinal < 0) rotacaoFinal += 360;

        let indexSorteado = Math.round((360 - rotacaoFinal) / anguloPasso) % numSegmentos;
        if (indexSorteado < 0) indexSorteado += numSegmentos;

        console.log("%c >>> VENCEDOR CALCULADO: " + indexSorteado + " (Rot: " + Math.round(rotacaoFinal) + "°) <<< ", "background: #ec1392; color: white; font-weight: bold;");
        adicionarDigito(indexSorteado);

        if (estado.config.modo === 'auto' && estado.tempResult.length < estado.digitCount) {
            setTimeout(() => {
                iniciarCargaAutomatica();
            }, 2000);
        }
    }

    function iniciarCargaAutomatica() {
        if (isSpinning) return;
        estado.isAutoCharging = true;
        btnTrigger.classList.add('auto-charging'); // Efeito visual de "click"
        document.getElementById('status-text').innerText = "Carregando próximo dígito...";

        // Simular o pressionamento por um tempo aleatório para dar realismo
        const tempoCarga = 800 + Math.random() * 1000;
        setTimeout(() => {
            estado.isAutoCharging = false;
            btnTrigger.classList.remove('auto-charging'); // Remover efeito visual
            dispararSorteio();
        }, tempoCarga);
    }

    function adicionarDigito(num) {
        estado.tempResult.push(num);
        console.log("Dígito adicionado:", num, "Resultado parcial:", estado.tempResult);
        atualizarSlots();

        if (estado.tempResult.length < estado.digitCount) {
            document.getElementById('status-text').innerText = `Girar para o ${estado.tempResult.length + 1}º dígito...`;
        } else {
            document.getElementById('status-text').innerText = "Sorteio Completo! Clique para Reiniciar";
            const btnReiniciar = document.createElement('button');
            btnReiniciar.innerText = "Reiniciar";
            btnReiniciar.className = "glass";
            // Usar cor primária para o texto do botão para ser visível no claro e escuro
            btnReiniciar.style = "margin-top: 10px; padding: 5px 15px; border-radius: 20px; color: hsl(var(--primaria)); cursor: pointer; border: 1px solid hsla(var(--primaria), 0.3); font-weight: bold;";
            btnReiniciar.onclick = () => {
                estado.tempResult = [];
                atualizarSlots();
                document.getElementById('status-text').innerText = "Gire para o 1º dígito...";
            };
            document.getElementById('status-text').appendChild(document.createElement('br'));
            document.getElementById('status-text').appendChild(btnReiniciar);

            // --- Hook de Integração (Módulo) ---
            const resultadoFinal = estado.tempResult.join('');

            // 1. Disparar Evento Customizado no Navegador
            const event = new CustomEvent('machsorte:finalizado', {
                detail: { resultado: resultadoFinal }
            });
            window.dispatchEvent(event);

            // 2. Comunicar via postMessage (para Iframes)
            if (window.parent !== window) {
                window.parent.postMessage({
                    origem: 'machsorte',
                    acao: 'sorteio_concluido',
                    resultado: resultadoFinal
                }, '*');
            }

            console.log("Evento de conclusão disparado:", resultadoFinal);
            showConfetti();
        }
    }

    function atualizarSlots() {
        const container = document.getElementById('slots-sorteio');
        if (!container) return;

        container.innerHTML = '';
        console.log("Renderizando slots para:", estado.tempResult);

        for (let i = 0; i < estado.digitCount; i++) {
            const slot = document.createElement('div');
            // O slot atual (próximo a ser preenchido) ganha a classe 'active'
            const isActive = i === estado.tempResult.length && estado.tempResult.length < estado.digitCount;
            slot.className = `slot-box ${isActive ? 'active' : ''}`;

            const span = document.createElement('span');
            if (i < estado.tempResult.length) {
                span.innerText = estado.tempResult[i];
                span.className = 'animate-draw';
            } else {
                span.innerText = '-';
            }

            slot.appendChild(span);
            container.appendChild(slot);
        }
    }

    function showConfetti() {
        // Simulação de confete ou efeito de vitória
        console.log("VITÓRIA: ", estado.tempResult.join(''));
    }

    // --- Roteamento SPA ---
    const views = {
        draw: document.getElementById('view-draw'),
        config: document.getElementById('view-config')
    };
    const navItems = {
        draw: document.getElementById('nav-draw'),
        config: document.getElementById('nav-config')
    };

    function switchView(viewName) {
        Object.keys(views).forEach(key => {
            views[key].style.display = key === viewName ? 'flex' : 'none';
            if (navItems[key]) {
                navItems[key].classList.toggle('active', key === viewName);
            }
        });

        // Reposicionar PaperJS se necessário
        if (viewName === 'draw') {
            paper.view.requestUpdate();
            roletaScope.view.requestUpdate();
        }
    }

    navItems.draw.onclick = () => switchView('draw');
    navItems.config.onclick = () => switchView('config');

    // --- Lógica de Alternância de Tema Central ---
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.onclick = () => {
            estado.config.tema = estado.config.tema === 'dark' ? 'light' : 'dark';
            updateConfigUI();
            desenharRoleta();
        };
    }

    // --- Lógica de Configuração ---
    const digitBtns = document.querySelectorAll('.digit-btn');
    const modeCards = document.querySelectorAll('.mode-card');
    const rangePreview = document.getElementById('config-range-preview');
    const possibilitiesText = document.getElementById('config-possibilities');

    function updateConfigUI() {
        digitBtns.forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.value) === estado.digitCount);
        });
        modeCards.forEach(card => {
            card.classList.toggle('active', card.dataset.mode === estado.config.modo);
        });

        const max = '9'.repeat(estado.digitCount);
        const min = '0'.repeat(estado.digitCount);
        rangePreview.innerHTML = `${min} <span style="color: hsl(var(--primaria));">—</span> ${max}`;
        possibilitiesText.innerText = `${Math.pow(10, estado.digitCount).toLocaleString()} Possibilidades`;

        // Aplicar Tema ao HTML principal para evitar conflitos de variáveis CSS
        document.documentElement.setAttribute('data-tema', estado.config.tema);

        // Atualizar ícone do botão central
        const icon = themeBtn?.querySelector('span');
        if (icon) {
            icon.innerText = estado.config.tema === 'dark' ? 'light_mode' : 'dark_mode';
        }
    }

    digitBtns.forEach(btn => {
        btn.onclick = () => {
            estado.digitCount = parseInt(btn.dataset.value);
            updateConfigUI();
        };
    });

    modeCards.forEach(card => {
        card.onclick = () => {
            estado.config.modo = card.dataset.mode;
            updateConfigUI();
        };
    });

    document.getElementById('save-config').onclick = () => {
        // Reiniciar sorteio atual ao salvar novas configs
        estado.tempResult = [];
        atualizarSlots();
        document.getElementById('status-text').innerText = "Gire para o 1º dígito...";
        switchView('draw');

        // Aqui poderíamos fazer um fetch para salvar no config.json via PHP
        console.log("Configurações salvas:", estado);
    };

    updateConfigUI();

    // Evento de Frame (60fps)
    paper.view.onFrame = (event) => {
        if (estado.isPressing || estado.isAutoCharging) {
            // Aumenta suavemente
            if (estado.forca < 100) {
                estado.forca += 1.5;
            }
        } else {
            // Retrai lentamente
            if (estado.forca > 0) {
                estado.forca -= 0.8;
            }
        }

        // Limitar
        estado.forca = Math.max(0, Math.min(100, estado.forca));

        // Atualizar visual do PaperJS
        const currentLength = (estado.forca / 100) * totalLength;
        activeCircle.dashArray = [currentLength, totalLength];
    };

    // --- Controle do Botão ---
    const btnTrigger = document.getElementById('power-trigger');
    let pressTimer = null;

    const startPress = (e) => {
        if (isSpinning) return;
        e.preventDefault();
        estado.isPressing = true;
    };

    const endPress = (e) => {
        if (!estado.isPressing) return;
        e.preventDefault();
        estado.isPressing = false;

        // Se soltar com forca mínima
        if (estado.forca > 5) {
            dispararSorteio();
        }
    };

    btnTrigger.addEventListener('mousedown', startPress);
    btnTrigger.addEventListener('touchstart', startPress);
    window.addEventListener('mouseup', endPress);
    window.addEventListener('touchend', endPress);

    // Inicializar slots
    atualizarSlots();
    console.log("MachSorte inicializado com Roleta e Força");
});
