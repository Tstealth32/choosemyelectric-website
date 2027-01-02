(() => {
  const fields = document.getElementById("rate-fields");
  const inputs = [...fields.querySelectorAll("input")];
  const result = document.getElementById("difference");
  const totals = document.getElementById("totals");
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
  const formats = [
    [/^(?:\d{1,6}|\d{1,3},\d{3})$/, "Use whole kWh from 1 to 999,999."],
    [/^\d{0,3}(?:\.\d{0,5})?$/, "Use cents per kWh, like 14.725. Enter up to 5 decimal places."],
    [/^\d{0,5}(?:\.\d{0,2})?$/, "Use a monthly fee like 5.50, or 0 for none."]
  ];

  function update() {
    let error = "";
    const values = inputs.map((input, index) => {
      const value = input.value.trim();
      const [pattern, hint] = formats[index === 0 ? 0 : (index % 2 ? 1 : 2)];
      const number = Number(value.replace(",", ""));
      const valid = pattern.test(value) && /\d/.test(value) && (index !== 0 || number > 0);
      input.setAttribute("aria-invalid", String(!valid));
      if (!valid && !error) error = hint;
      return number;
    });
    if (error) {
      result.textContent = "Check the highlighted fields";
      totals.textContent = error;
      return;
    }
    const [usage, current, currentFee, offer, offerFee] = values;
    // Round each monthly supply subtotal once, using integer hundred-thousandths of a cent.
    const cents = (rate, fee) => Math.round(usage * Math.round(rate * 100000) / 100000) + Math.round(fee * 100);
    const before = cents(current, currentFee);
    const after = cents(offer, offerFee);
    const delta = after - before;
    result.textContent = delta === 0 ? "Same monthly supply cost" :
      money.format(Math.abs(delta) / 100) + (delta < 0 ? " less" : " more") + " per month";
    totals.textContent = "Current " + money.format(before / 100) + " · New offer " + money.format(after / 100);
  }

  fields.addEventListener("input", update);
  document.getElementById("reset-rates").addEventListener("click", () => {
    inputs.forEach(input => { input.value = input.defaultValue; });
    update();
    inputs[0].focus();
  });
  update();
  fields.hidden = false;
  document.querySelector(".rate-zip form").addEventListener("submit", event => {
    if (!event.defaultPrevented && typeof trackSiteEvent === "function") {
      trackSiteEvent("calculator_zip_submit", { page_path: location.pathname });
    }
  });
})();
