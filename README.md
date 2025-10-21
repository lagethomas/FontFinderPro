# FontFinderPro
### 🕵️‍♂️ Identificador de fontes em sites

**FontFinderPro** é uma extensão de navegador simples e poderosa que permite identificar instantaneamente a família da fonte (`font-family`) de qualquer elemento em uma página web apenas passando o mouse sobre ele. Ative e desative o modo localizador facilmente para uma experiência de navegação ininterrupta.

---

## ✨ Recursos

* **Identificação Instantânea:** Exibe a `font-family` do elemento sob o cursor em um overlay flutuante.
* **Modo Toggle:** Ative ou desative o localizador com um clique no ícone da extensão (Action Button) ou através do botão no popup.
* **Feedback Visual:** O ícone da extensão exibe um `badge 'ON'` e o popup exibe um status 'Ativo' quando o localizador está em execução na aba atual.
* **Destaque do Elemento:** O elemento atualmente sob o mouse é destacado com um contorno tracejado `#ffc107` (amarelo).
* **Design Clean:** Interface de popup moderna e responsiva, utilizando uma paleta de cores profissional (Azul Institucional `#007bff`).

## 💻 Instalação (Para Desenvolvedores)

Como esta é uma extensão local, siga os passos abaixo para carregá-la no Google Chrome (ou em navegadores baseados em Chromium):

1.  **Baixe ou Clone** o repositório para uma pasta no seu computador.
2.  Abra o Chrome e navegue até `chrome://extensions`.
3.  Ative o **Modo Desenvolvedor** (Developer Mode) no canto superior direito.
4.  Clique em **Carregar sem compactação** (Load unpacked).
5.  Selecione a pasta raiz do projeto `FontFinderPro`.
6.  O ícone da extensão aparecerá na sua barra de ferramentas.

## 🚀 Uso

1.  Navegue até a página web onde você deseja identificar as fontes.
2.  Clique no ícone **FontFinderPro** para abrir o popup.
3.  Clique no botão **"Ativar Localizador"** (ou clique diretamente no ícone da extensão, que também funciona como toggle).
4.  O status mudará para `Modo: Ativo`.
5.  Passe o mouse sobre qualquer texto ou elemento na página. O nome da fonte aparecerá em um overlay no canto superior direito da tela.
6.  Para interromper, clique no botão **"Parar Localizador"** no popup ou clique novamente no ícone da extensão.

## 🛠️ Tecnologias

A extensão é desenvolvida usando as seguintes tecnologias:

* **Manifest V3**
* HTML
* CSS (`css/style.css`)
* JavaScript (Background Service Worker, Content Script e Popup Script)

## 👤 Autor

**Thomas Marcelino**
* **Email:** lage.thomas@gmail.com
* **Website:** [https://wpmasters.com.br](https://wpmasters.com.br)

## 📜 Licença

Este projeto está licenciado sob a **Licença MIT** - consulte o arquivo `LICENSE` para mais detalhes.
