let amount1 = document.querySelector("#amount1");
let dropdowns = document.querySelectorAll("#converter select");
let btn = document.querySelector("#Convert");
let msg = document.querySelector("#msg")
async function loadRates() {
  const response = await fetch("https://api.frankfurter.dev/v2/rates?base=USD");

  if (!response.ok) {
    throw new Error("Could not load exchange rates.");
  }

  const rows = await response.json();
  const rates = { USD: 1 };

  for (const row of rows) {
    rates[row.quote] = row.rate;
  }

  return rates;
}

function convertCurrency(amount, from, to, rates) {
  if (!Object.hasOwn(rates, from) || !Object.hasOwn(rates, to)) {
    throw new Error(`Exchange rate unavailable for ${from} or ${to}.`);
  }

  return (amount / rates[from]) * rates[to];
}

loadRates()
  .then((rates) => {
    const currencyCodes = Object.keys(countryList).filter((code) =>
      Object.hasOwn(rates, code),
    );

    const fromSelect = document.querySelector('#converter select[name="from"]');
    const toSelect = document.querySelector('#converter select[name="to"]');

    for (const select of [fromSelect, toSelect]) {
      select.replaceChildren();

      for (const currCode of currencyCodes) {
        const option = document.createElement("option");
        option.textContent = currCode;
        option.value = currCode;
        select.append(option);
      }

      select.value = select === fromSelect ? "USD" : "INR";
      updateFlag(select);
      select.addEventListener("change", () => updateFlag(select));
    }
    btn.addEventListener("click", (event) => {
      event.preventDefault();

      const input = amount1.value.trim();
      const amount = Number(input);

      if (input === "" || !Number.isFinite(amount)) {
        console.log("Enter a valid amount.");
        return;
      }

      const result = convertCurrency(
        amount,
        fromSelect.value,
        toSelect.value,
        rates,
      );
      msg.innerHTML = result.toFixed(2);
    });
    function updateFlag(select) {
      const img = select.parentElement.querySelector("img");
      if (img) {
        const countryCode = countryList[select.value];
        img.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
      }
    }
  })
  .catch((error) => console.error(error.message));
