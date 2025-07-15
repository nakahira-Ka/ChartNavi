// function updateCharts() {
//   const s1 = stock1.value;
//   const s2 = stock2.value;

//   // 両方とも未選択
//   if (!s1 && !s2) {
//     charts.innerHTML = "<p>少なくとも1つの銘柄を選んでください。</p>";
//     return;
//   }

//   if (s1 && s2 && s1 === s2) {
//     charts.innerHTML = "<p>同じ銘柄が選択されています。異なる銘柄を選んでください。</p>";
//     return;
//   }

//   // 選択された銘柄だけを表示
//   charts.innerHTML = "";
//   [s1, s2].forEach(symbol => {
//     if (symbol) {
//       const iframe = document.createElement("iframe");
//       iframe.src = `https://s.tradingview.com/widgetembed/?symbol=${symbol}&interval=D&hidesidetoolbar=1&symboledit=1&saveimage=1&toolbarbg=f1f3f6&studies=[]&theme=light&style=1&timezone=Asia%2FTokyo&withdateranges=1&hideideas=1&enabled_features=[]&disabled_features=[]&locale=ja`;
//       iframe.allowFullscreen = true;
//       charts.appendChild(iframe);
//     }
//   });
// }


// stock1.addEventListener("change", updateCharts);
// stock2.addEventListener("change", updateCharts);


// async function fetchNASDAQSymbols() {
//   const res = await fetch("https://scanner.tradingview.com/america/scan", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ filter: [{ "left": "exchange", "operation": "equal", "right": "NASDAQ" }], symbols: { query: {}, tickers: [] }, columns: ["logoid", "name", "close"] })
//   });
//   const js = await res.json();
//   return js.data.map(d => d.s); // e.g. "NASDAQ:AAPL"
// }

// async function populate() {
//   const syms = await fetchNASDAQSymbols();
//   syms.forEach(sym => {
//     const sel = document.getElementById("stock1");
//     const opt = document.createElement("option");
//     opt.value = sym;
//     opt.text = sym.split(":")[1];
//     sel.appendChild(opt);
//     // 同様に stock2 にも追加
//   });
// }

// populate();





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

const stock1 = document.getElementById("stock1");
const stock2 = document.getElementById("stock2");
const charts = document.getElementById("charts");

async function fetchNASDAQSymbols() {
  const res = await fetch("/proxy/tradingview/scan", { // プロキシエンドポイント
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
  return js.data.map(d => d.s); // "NASDAQ:AAPL" 等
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
