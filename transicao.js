
/* Transição entre páginas — Museu Virtual Tarsila
   Gradiente em tons de azul + nome da página.
   Saída: 0,6 segundo.
   Entrada: 0,9 segundo.
*/

(function () {
  "use strict";

  var KEY = "jornada-transicao";

  // Duração de cada parte da transição
  var DUR_SAIDA = 1000;
  var DUR_ENTRADA = 1000;

  var NOMES = {
    "index.html": "Museu Virtual",
    "jogo-memoria.html": "Jogo da Memória",
    "quiz.html": "Quiz das Obras",
    "linha-do-tempo.html": "Linha do Tempo",
    "acerte-pintura.html": "Acerte a Pintura"
  };

  var reduz = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.documentElement;

  // Criação do estilo da transição
  var css = document.createElement("style");

  css.textContent = `
    #tr-overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      display: none;
      overflow: hidden;
      pointer-events: none;
      background: linear-gradient(
        135deg,
        #0b1f3a,
        #123e68,
        #1e6091,
        #4ea3d8,
        #a9d6e5
      );
    }

    #tr-overlay.ativo {
      display: grid;
      place-items: center;
      pointer-events: all;
    }

    #tr-overlay .conteudo {
      text-align: center;
      color: white;
      padding: 25px;
      opacity: 0;
      transform: translateY(15px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }

    #tr-overlay.cobrido .conteudo {
      opacity: 1;
      transform: translateY(0);
    }

    #tr-overlay .nome {
      font-family: 'Outfit', 'Manrope', sans-serif;
      font-size: clamp(28px, 5vw, 52px);
      font-weight: 800;
      letter-spacing: 1px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    #tr-overlay .sub {
      margin-top: 12px;
      font-family: 'Outfit', 'Manrope', sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 5px;
      opacity: 0.85;
    }

    /* Animação de saída */
    #tr-overlay.cobrindo {
      animation: tr-entrada ${DUR_SAIDA}ms ease-in-out forwards;
    }

    /* Animação de entrada */
    #tr-overlay.revelando {
      animation: tr-saida ${DUR_ENTRADA}ms ease-in-out forwards;
    }

    @keyframes tr-entrada {
      from {
        opacity: 0;
        clip-path: inset(0 0 100% 0);
      }
      to {
        opacity: 1;
        clip-path: inset(0 0 0 0);
      }
    }

    @keyframes tr-saida {
      from {
        opacity: 1;
        clip-path: inset(0 0 0 0);
      }
      to {
        opacity: 0;
        clip-path: inset(0 0 100% 0);
      }
    }

    #tr-overlay.reduz {
      animation: none !important;
      clip-path: none;
      transition: opacity 0.2s ease;
    }

    #tr-overlay.reduz .conteudo {
      transition: none;
    }
  `;

  root.appendChild(css);

  // Criação da tela de transição
  var ov = document.createElement("div");
  ov.id = "tr-overlay";
  ov.setAttribute("aria-hidden", "true");

  ov.innerHTML = `
    <div class="conteudo">
      <div class="nome"></div>
      <div class="sub">TARSILA DO AMARAL</div>
    </div>
  `;

  if (reduz) {
    ov.classList.add("reduz");
  }

  root.appendChild(ov);

  // Identifica o nome da página
  function nomeDe(url) {
    var arquivo = (url.pathname.split("/").pop() || "index.html").toLowerCase();
    return NOMES[arquivo] || "Museu Virtual";
  }

  // Mostra a transição de entrada
  function revelar() {
    ov.className = (reduz ? "reduz " : "") + "ativo cobrido";

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ov.classList.remove("cobrido");

        if (reduz) {
          ov.className = "reduz";
          return;
        }

        ov.classList.add("revelando");

        setTimeout(function () {
          ov.className = "";
        }, DUR_ENTRADA);
      });
    });
  }

  var indo = false;

  // Navega para outra página
  function irPara(href) {
    if (indo) return;

    var url;

    try {
      url = new URL(href, location.href);
    } catch (e) {
      location.href = href;
      return;
    }

    indo = true;

    ov.querySelector(".nome").textContent = nomeDe(url);

    ov.className = (reduz ? "reduz " : "") + "ativo cobrindo";

    if (reduz) {
      setTimeout(function () {
        location.href = url.href;
      }, 200);
      return;
    }

    setTimeout(function () {
      ov.classList.add("cobrido");
    }, 300);

    setTimeout(function () {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch (e) {}

      location.href = url.href;
    }, DUR_SAIDA);
  }

  window.irPara = irPara;

  // Detecta os cliques nos links
  document.addEventListener("click", function (e) {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) return;

    var a = e.target.closest && e.target.closest("a[href]");

    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

    var url;

    try {
      url = new URL(a.href, location.href);
    } catch (err) {
      return;
    }

    // Ignora âncoras na mesma página
    if (url.pathname === location.pathname && url.hash) return;

    // Aceita somente páginas HTML
    if (!/\.html?$/i.test(url.pathname)) return;

    e.preventDefault();
    irPara(url.href);
  });

  // Transição ao entrar na página
try {
    sessionStorage.removeItem(KEY);
} catch (e) {}

ov.querySelector(".nome").textContent = nomeDe(new URL(location.href));

// Prepara a tela azul
ov.className = (reduz ? "reduz " : "") + "ativo cobrido";

// Inicia a animação depois que a página carregar
function iniciarEntrada() {
    revelar();
}

if (document.readyState === "complete") {
    requestAnimationFrame(iniciarEntrada);
} else {
    window.addEventListener("load", iniciarEntrada, { once: true });
}

  // Botão voltar do navegador
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      indo = false;
      ov.className = reduz ? "reduz" : "";
    }
  });

})();
