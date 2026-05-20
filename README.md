# Sistema de Senhas - Junta Médica

Sistema simples para organizar a chegada dos servidores e o envio para o setor de perícia.

## Como usar

Abra o arquivo `index.html` no navegador.

## Fluxo

- O setor de cadastro informa o nome do servidor e clica em `Registrar`.
- O sistema grava a senha, data e hora de chegada.
- A lista do cadastro fica em ordem de chegada.
- Ao registrar, o servidor já aparece na fila do setor de perícia.
- O setor de perícia também vê a fila em ordem de chegada.
- A opção `Alterar próxima senha` permite continuar no dia seguinte na numeração desejada.

## Observação

Os dados ficam salvos no navegador do computador usado, por meio de `localStorage`.
