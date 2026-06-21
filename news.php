<?php

$apiKey = "dpSiopwnwHGXw2i0F36FtpuW2W21hphGjTkZeRUt";


$url =
"https://api.marketaux.com/v1/news/all" .
"?symbols=AAPL,NVDA,TSLA,MSFT" .
"&filter_entities=true" .
"&limit=3" .
"&language=ja" .
"&api_token=" . $apiKey;

header("Content-Type: application/json");

echo file_get_contents($url);