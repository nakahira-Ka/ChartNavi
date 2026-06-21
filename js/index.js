  // 企業&為替
(function() {
  const container = document.querySelector('#ticker-tape .tradingview-widget-container');
  if (!container) return;

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
  script.async = true;
  // JSON 設定を文字列化して script タグ内に挿入
  script.text = JSON.stringify({
    symbols: [
      { description: "TSLA", proName: "NASDAQ:TSLA" },
      { description: "AAPL", proName: "NASDAQ:AAPL" },
      { description: "NVDA", proName: "NASDAQ:NVDA" },
      // ...他シンボル
    ],
    showSymbolLogo: true,
    colorTheme: "light",
    isTransparent: false,
    displayMode: "adaptive",
    locale: "en"
  }, null, 2);

  container.appendChild(script);
})();

(() => {
  const container = document.querySelector('#ticker-tape .tradingview-widget-container');
  if (!container) return;

  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';
  script.async = true;

  script.text = JSON.stringify({
    symbols: [
      { description: "EUR/USD", proName: "FX:EURUSD" },
      { description: "USD/JPY", proName: "FX:USDJPY" },
      { description: "GBP/USD", proName: "FX:GBPUSD" },
      { description: "AUD/USD", proName: "FX:AUDUSD" },
      { description: "USD/CHF", proName: "FX:USDCHF" }
    ],
    showSymbolLogo: false,
    colorTheme: "light",
    isTransparent: false,
    displayMode: "adaptive",
    locale: "en",
    largeChartUrl: "https://your-site.com/forex-page"
  });

  container.appendChild(script);
})();
// 選び表示する
const stock1 = document.getElementById("stock1");
const stock2 = document.getElementById("stock2");
const charts = document.getElementById("charts");

async function fetchNASDAQSymbols() {
  const res = await fetch("/proxy/tradingview/scan", { 
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filter: [
        { left: "exchange", operation: "equal", right: "NASDAQ" }
      ],
      symbols: { query: {}, tickers: [] },
      columns: ["name"]
    })
  });
  const js = await res.json();
  return js.data.map(d => d.s); 
}

async function populateSelects() {
  try {
    const syms = await fetchNASDAQSymbols();
    [stock1, stock2].forEach(sel => {
      sel.innerHTML = '<option value="">-- 選択してください --</option>';
      syms.forEach(sym => {
        const opt = document.createElement("option");
        opt.value = sym;
        opt.text = sym.split(":")[1];
        sel.appendChild(opt);
      });
    });
  } catch (e) {
    console.error("symbol取得エラー:", e);
    // フォールバック：静的リスト
    const fallback = ["NASDAQ:AAPL", "NASDAQ:MSFT", "NASDAQ:GOOGL", "NASDAQ:TSLA"];
    [stock1, stock2].forEach(sel => {
      sel.innerHTML = '<option value="">-- 選択してください --</option>';
      fallback.forEach(sym => {
        const opt = new Option(sym.split(":")[1], sym);
        sel.add(opt);
      });
    });
  }
}

function updateCharts() {
  const s1 = stock1.value;
  const s2 = stock2.value;

  if (!s1 && !s2) {
    charts.innerHTML = "<p>少なくとも1つ選んでください。</p>";
    return;
  }
  if (s1 && s2 && s1 === s2) {
    charts.innerHTML = "<p>同じ銘柄が選択されています。異なる銘柄を選んでください。</p>";
    return;
  }

  charts.innerHTML = "";
  [s1, s2].forEach(symbol => {
    if (symbol) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://s.tradingview.com/widgetembed/?symbol=${symbol}&interval=D&locale=ja`;
      iframe.allowFullscreen = true;
      charts.appendChild(iframe);
    }
  });
}

stock1.addEventListener("change", updateCharts);
stock2.addEventListener("change", updateCharts);

// 初期処理
populateSelects().then(updateCharts);

window.addEventListener('load', adjustNewsHeight);
window.addEventListener('resize', adjustNewsHeight);

function adjustNewsHeight() {
  const kk = document.querySelector('.KK');
  const news = document.querySelector('.news');
  news.style.height = kk.offsetHeight + 'px';
}

//非同期
  document.querySelectorAll('.load-link').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const url = this.getAttribute('href');

      fetch(url)
        .then(response => response.text())
        .then(html => {
          document.querySelectorAll('.article').forEach(el => el.style.display = 'none');
          document.getElementById('content-area').innerHTML = html;
          
          const backBtn = document.querySelector('#content-area .back-btn a');
          if (backBtn) {
            backBtn.addEventListener('click', function(e) {
              e.preventDefault();

              document.querySelectorAll('.article').forEach(el => el.style.display = '');

              document.getElementById('content-area').innerHTML = '';
            });
          }
        });
    });
  });


  async function loadNews() {
    const res = await fetch("news.php");
    const json = await res.json();
    const newsList = document.getElementById("news-list");
    newsList.innerHTML = "";
    json.data.forEach(article => {
      const div = document.createElement("div");
      div.className = "article";
      div.innerHTML = `
        <h2>${article.title}</h2>
        <p>${article.source}</p>
      `;
      div.addEventListener("click", () => {
        showArticle(article);
      });
      newsList.appendChild(div);
    });
  }

  function showArticle(article) {
    const newsList = document.getElementById("news-list");
    const contentArea = document.getElementById("content-area");
    newsList.style.display = "none";
    let symbolsHtml = "";
    if(article.entities){
      article.entities.forEach(entity => {
        symbolsHtml += `
          <button
            onclick="showStock('${entity.symbol}')">
            ${entity.symbol}
          </button>
        `;
      });
    }
    contentArea.innerHTML = `
      <h2>${article.title}</h2>
      <p>
        ${article.description || article.snippet}
      </p>
      <h3>関連銘柄</h3>
      ${symbolsHtml}
      <div id="article-chart"></div>
      <p class="back-btn">
        <a href="#" id="backBtn">
          戻る
        </a>
      </p>
    `;
    document.getElementById("backBtn")
      .addEventListener("click", function(e){
        e.preventDefault();
        contentArea.innerHTML = "";
        newsList.style.display = "block";
      });
  }

  function showStock(symbol){
    const chart = document.getElementById("article-chart");
    chart.innerHTML = `
      <iframe
        src="https://s.tradingview.com/widgetembed/?symbol=NASDAQ:${symbol}&interval=D&locale=ja"
        style="width:100%;height:500px;border:0;"
        allowfullscreen>
      </iframe>
    `;
  }

  loadNews();