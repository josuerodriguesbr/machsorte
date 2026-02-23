# Guia de Integração - O MachSorte como Módulo

Esta documentação descreve como utilizar o MachSorte dentro de outros projetos (padrão Módulo), permitindo que ele receba parâmetros externos e devolva resultados para um sistema "pai".

## 1. Funcionamento Híbrido

O MachSorte foi projetado para ser **independente**. Ele funciona plenamente de forma direta, mas ativa funcionalidades extras quando detecta que está sendo usado como ferramenta de outro sistema.

### Detecção Inteligente (Modo Híbrido)
No início do `app.js`, uma verificação simples define o comportamento:
- **Acesso Direto**: Sem parâmetros na URL, carrega o `config.json` normalmente (Ex: 3 dígitos, modo manual).
- **Como Módulo**: Se acessado via `index.php?digitos=5&tema=light`, o app prioriza esses valores automaticamente.

## 2. Comunicação de Saída (Events & postMessage)

O MachSorte utiliza **Eventos Customizados** para avisar ao sistema pai quando um sorteio foi concluído. Isso permite uma integração "limpa" onde o MachSorte não precisa conhecer o código do outro sistema.

### Implementação Recomendada
O MachSorte emite um sinal `machsorte:finalizado` carregando o resultado.
```javascript
// Exemplo de como o sistema pai escuta o resultado
window.addEventListener('machsorte:finalizado', (evento) => {
    const numeroSorteado = evento.detail.resultado;
    console.log("Número recebido do MachSorte:", numeroSorteado);
    // Lógica para fechar modal, salvar no banco, etc.
});
```
Se o usuário estiver usando o app sozinho, esse sinal é simplesmente ignorado pelo navegador, garantindo compatibilidade total.

## 3. Integração via Iframe (O Padrão Ouro)

A forma mais robusta de integrar o MachSorte é através de um **Iframe**. Seu projeto principal abre o MachSorte em um "buraco" na tela:

1.  **O Show**: O MachSorte executa toda a experiência visual premium (roleta, medidor de força, efeitos).
2.  **O Aviso**: Ao terminar o último dígito, o MachSorte envia uma mensagem via `window.postMessage`.
3.  **A Conclusão**: O seu sistema recebe a mensagem "Ei, acabei! O número foi 739", valida o prêmio e fecha a interface do sorteio.

## Resumo da Versatilidade
O MachSorte continua sendo o "rei da festa" quando usado sozinho, mas agora possui a capacidade de ser um "convidado de luxo" em sistemas maiores, resolvendo toda a parte visual e mecânica do sorteio de forma isolada.

---
*Documentação de arquitetura para expansão futura do ecossistema MachSorte.*
