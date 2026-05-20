# Sistema de Senhas - Junta Medica

Sistema simples para organizar a chegada dos servidores e o envio para o setor de pericia.

## Como usar

Abra o arquivo `index.html` no navegador.

## Fluxo

- O setor de cadastro informa o nome do servidor, escolhe o tipo de atendimento e clica em `Registrar`.
- O sistema grava a senha, data e hora de chegada.
- Os tipos de atendimento disponíveis são: licença médica, readaptação, admissional e redução de carga horária.
- A lista do cadastro fica em ordem de chegada.
- Ao registrar, o servidor ja aparece na fila do setor de pericia.
- O setor de pericia tambem ve a fila em ordem de chegada.
- A opcao `Alterar proxima senha` permite continuar no dia seguinte na numeracao desejada.

## Observacao

Os dados ficam salvos no navegador do computador usado, por meio de `localStorage`.
