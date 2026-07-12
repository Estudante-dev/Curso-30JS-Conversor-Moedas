const API_BASE = "https://api.exchangerate-api.com/v4/latest";

const CURRENCY_LOCALE = {
  BRL: "pt-BR",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  JPY: "ja-JP",
  CAD: "en-CA",
  AUD: "en-AU",
  CHF: "de-CH",
  ARS: "es-AR",
};

const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from-currency");
const toSelect = document.getElementById("to-currency");
const swapBtn = document.getElementById("swap-btn");
const convertBtn = document.getElementById("convert-btn");
const resultBox = document.getElementById("result");
const resultValue = document.getElementById("result-value");
const resultRate = document.getElementById("result-rate");
const statusEl = document.getElementById("status");
const amountError = document.getElementById("amount-error");

let ratesCache = {
  base: null,
  rates: null,
  fetchedAt: 0,
};

const CACHE_TTL_MS = 10 * 60 * 1000;

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("is-error", isError);
}

function clearStatus() {
  statusEl.textContent = "";
  statusEl.classList.remove("is-error");
}

function showAmountError(show) {
  amountError.hidden = !show;
  amountInput.classList.toggle("is-invalid", show);
}

function isValidAmount(value) {
  return Number.isFinite(value) && value >= 0;
}

function formatCurrency(value, currency) {
  const locale = CURRENCY_LOCALE[currency] || "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(value);
}

async function fetchRates(base) {
  const now = Date.now();
  if (
    ratesCache.base === base &&
    ratesCache.rates &&
    now - ratesCache.fetchedAt < CACHE_TTL_MS
  ) {
    return ratesCache.rates;
  }

  const response = await fetch(`${API_BASE}/${base}`);

  if (!response.ok) {
    throw new Error("Não foi possível obter as taxas de câmbio.");
  }

  const data = await response.json();

  if (!data?.rates) {
    throw new Error("Resposta da API inválida.");
  }

  ratesCache = {
    base,
    rates: data.rates,
    fetchedAt: now,
  };

  return data.rates;
}

function getRate(rates, from, to) {
  if (from === to) return 1;
  const rate = rates[to];
  if (typeof rate !== "number") {
    throw new Error(`Taxa não encontrada para ${to}.`);
  }
  return rate;
}

async function convert() {
  const amount = Number(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (!isValidAmount(amount)) {
    showAmountError(true);
    resultBox.hidden = true;
    setStatus("Valor inválido. Use um número maior ou igual a zero.", true);
    return;
  }

  showAmountError(false);
  clearStatus();
  convertBtn.disabled = true;
  convertBtn.textContent = "Convertendo...";

  try {
    const rates = await fetchRates(from);
    const rate = getRate(rates, from, to);
    const converted = amount * rate;

    resultValue.textContent = `${formatCurrency(amount, from)} ${from} = ${formatCurrency(converted, to)} ${to}`;
    resultRate.textContent = `1 ${from} = ${formatCurrency(rate, to)} ${to}`;
    resultBox.hidden = false;
    setStatus("Taxas atualizadas via ExchangeRate-API.");
  } catch (error) {
    resultBox.hidden = true;
    setStatus(error.message || "Erro ao converter. Tente novamente.", true);
  } finally {
    convertBtn.disabled = false;
    convertBtn.textContent = "Converter";
  }
}

function swapCurrencies() {
  const previousFrom = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = previousFrom;

  swapBtn.classList.add("is-swapping");
  window.setTimeout(() => {
    swapBtn.classList.remove("is-swapping");
  }, 350);

  if (isValidAmount(Number(amountInput.value))) {
    convert();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  convert();
});

swapBtn.addEventListener("click", swapCurrencies);

amountInput.addEventListener("input", () => {
  const value = amountInput.value === "" ? NaN : Number(amountInput.value);

  if (amountInput.value !== "" && !isValidAmount(value)) {
    showAmountError(true);
    return;
  }

  showAmountError(false);
});

amountInput.addEventListener("change", () => {
  if (isValidAmount(Number(amountInput.value))) {
    convert();
  }
});

fromSelect.addEventListener("change", () => {
  if (isValidAmount(Number(amountInput.value))) {
    convert();
  }
});

toSelect.addEventListener("change", () => {
  if (isValidAmount(Number(amountInput.value))) {
    convert();
  }
});

convert();
