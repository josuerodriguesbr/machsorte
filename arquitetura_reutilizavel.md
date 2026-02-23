# Arquitetura SPA Nativa (Padrão SendZap)

Este documento descreve o padrão arquitetural desenvolvido para o projeto SendZap, focado em **portabilidade, segurança sem banco de dados e alto desempenho** usando apenas recursos nativos.

## 1. Estrutura de Pastas de Referência
```text
/projeto-raiz
│   index.php           # Entry-point (SPA única)
├── api/                # Lógica de Backend
│   ├── init.php        # Inicializador e Helpers (Modularidade)
│   ├── contatos.php    # Exemplo de EndPoint de Dados
│   └── card.php        # Renderizador de Meta-tags (OpenGraph)
├── dados/              # Armazenamento (JSON)
│   └── .htaccess       # SEGURANÇA CRÍTICA: Bloqueio de acesso web
├── css/                # Estilos (Variáveis HSL, Temas Dark/Light)
└── js/                 # Lógica de Frontend (JS Nativo)
    └── app.js          # Gerenciamento de Estado e APIs
```

## 2. Pilares Técnicos

### A. Segurança (Pasta `dados/`)
Toda a persistência é feita em arquivos `.json`. Para impedir que alguém acesse os dados via URL, a pasta deve conter um `.htaccess` com:
```apache
Order deny,allow
Deny from all
```

### B. Modularidade (O arquivo `init.php`)
Uso de um inicializador central para gerenciar caminhos. Isso permite que o app seja movido para dentro de subpastas de outros projetos sem quebrar links.
- **Funções Reutilizáveis**: `sz_ler_json()` e `sz_gravar_json()`.

### C. Design Premium (JS/CSS Nativo)
- **CSS**: Uso de Variáveis CSS (`--primaria`, `--fundo`) para facilitar Temas Dark/Light.
- **JS**: Gerenciamento de cache local (`contatosCache`) para evitar requisições excessivas e manter a interface instantânea.

### D. Integração WhatsApp & Redes Sociais
- **Envio Direto**: Uso de `window.open('https://wa.me/...')` para precisão no destinatário.
- **Renderização de Cards**: Uso de um arquivo PHP (`card.php`) que contém meta-tags `og:image` e `og:title`. O WhatsApp lê esta página para gerar a miniatura visual, contornando a limitação de links diretos de imagem.

## 3. Como Replicar este Padrão
Quando solicitado a criar um novo app baseado no "Padrão SendZap":
1.  **Inicie pelo `init.php`**: Defina a constante de caminho de dados.
2.  **Proteja os Dados**: Crie o `.htaccess` imediatamente.
3.  **Use o Sistema de Temas**: Copie a estrutura de variáveis do `estilo.css`.
4.  **APIs RESTful**: Mantenha o padrão de métodos `GET`, `POST` e `DELETE` nativos.

---
*Este padrão foi otimizado para hospedagens compartilhadas (como Hostinger) e contextos onde simplicidade e robustez são prioridades.*
