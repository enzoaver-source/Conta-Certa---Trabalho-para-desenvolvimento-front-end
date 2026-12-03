(function () {
  "use strict";

  const calculations = window.ContaCertaCalculos;

  if (!calculations) {
    throw new Error("Não foi possível carregar as funções de cálculo.");
  }

  const currencyFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2
  });

  const decimalFormatter = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const oneDecimalFormatter = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  const integerFormatter = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0
  });

  const forms = {
    imc: document.querySelector("#form-imc"),
    tmb: document.querySelector("#form-tmb"),
    salario: document.querySelector("#form-salario")
  };

  const results = {
    imc: document.querySelector("#resultado-imc"),
    tmb: document.querySelector("#resultado-tmb"),
    salario: document.querySelector("#resultado-salario")
  };

  const initialResultContent = Object.fromEntries(
    Object.entries(results).map(([key, element]) => [key, element.innerHTML])
  );

  function parseLocaleNumber(rawValue, options = {}) {
    let value = String(rawValue)
      .trim()
      .replace(/R\$/gi, "")
      .replace(/\s/g, "");

    if (!value) {
      return Number.NaN;
    }

    const hasComma = value.includes(",");
    const hasDot = value.includes(".");

    if (hasComma && hasDot) {
      if (value.lastIndexOf(",") > value.lastIndexOf(".")) {
        value = value.replace(/\./g, "").replace(",", ".");
      } else {
        value = value.replace(/,/g, "");
      }
    } else if (hasComma) {
      value = value.replace(/\./g, "").replace(",", ".");
    } else if (hasDot && options.currency && /^[-+]?\d{1,3}(\.\d{3})+$/.test(value)) {
      value = value.replace(/\./g, "");
    }

    if (!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) {
      return Number.NaN;
    }

    return Number(value);
  }

  function formatCurrency(value) {
    return currencyFormatter.format(value);
  }

  function clearErrors(form) {
    form.querySelectorAll("[aria-invalid='true']").forEach((input) => {
      input.removeAttribute("aria-invalid");
    });

    form.querySelectorAll(".field-group.has-error").forEach((field) => {
      field.classList.remove("has-error");
    });

    form.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
  }

  function showError(input, message) {
    const field = input.closest(".field-group");
    const error = document.querySelector(`#${input.id}-erro`);

    input.setAttribute("aria-invalid", "true");
    field?.classList.add("has-error");

    if (error) {
      error.textContent = message;
    }
  }

  function validateNumber(input, options) {
    const value = parseLocaleNumber(input.value, { currency: options.currency });

    if (input.value.trim() === "") {
      showError(input, `Informe ${options.label}.`);
      return null;
    }

    if (!Number.isFinite(value)) {
      showError(input, `Digite ${options.label} usando apenas números.`);
      return null;
    }

    if (options.integer && !Number.isInteger(value)) {
      showError(input, `${options.labelCapitalized || "O valor"} deve ser um número inteiro.`);
      return null;
    }

    if (value < options.min || value > options.max) {
      showError(input, options.rangeMessage);
      return null;
    }

    return value;
  }

  function focusFirstError(form) {
    form.querySelector("[aria-invalid='true']")?.focus();
  }

  function renderBMI(result) {
    results.imc.innerHTML = `
      <div class="result-content">
        <span class="result-kicker">Seu resultado</span>
        <div class="metric-line">
          <strong class="metric-number">${decimalFormatter.format(result.value)}</strong>
          <span class="metric-unit">IMC</span>
        </div>
        <span class="result-status tone-${result.tone}">${result.category}</span>
        <p class="result-copy">${result.message}</p>

        <div class="imc-scale" aria-label="Escala visual das faixas de IMC">
          <div class="scale-track" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
            <i class="scale-marker" style="--marker-position: ${result.markerPosition.toFixed(2)}%"></i>
          </div>
          <div class="scale-labels" aria-hidden="true">
            <span>Baixo</span><span>Adequado</span><span>Sobrepeso</span><span>Obesidade</span>
          </div>
        </div>

        <div class="result-detail">
          <strong>Faixa de referência para esta altura</strong><br>
          Aproximadamente de ${oneDecimalFormatter.format(result.idealWeightMin)} kg a
          ${oneDecimalFormatter.format(result.idealWeightMax)} kg.
        </div>
      </div>
    `;
  }

  function renderTMB(value, sex) {
    const sexLabel = sex === "masculino" ? "masculina" : "feminina";
    const constant = sex === "masculino" ? "+ 5" : "− 161";

    results.tmb.innerHTML = `
      <div class="result-content">
        <span class="result-kicker">Estimativa em repouso</span>
        <div class="metric-line">
          <strong class="metric-number">${integerFormatter.format(Math.round(value))}</strong>
          <span class="metric-unit">kcal/dia</span>
        </div>
        <span class="result-status tone-good">Taxa metabólica basal</span>
        <p class="result-copy">
          Seu corpo gasta aproximadamente esse valor por dia para manter funções
          vitais como respiração, circulação e controle da temperatura.
        </p>
        <div class="result-detail">
          <strong>Como interpretar</strong><br>
          Atividades físicas e tarefas do dia a dia aumentam o gasto total de energia.
          Este número representa apenas uma estimativa em repouso.
        </div>
        <p class="formula-note">
          Equação ${sexLabel}: <strong>10 × peso + 6,25 × altura − 5 × idade ${constant}</strong>
        </p>
      </div>
    `;
  }

  function renderSalary(result) {
    const deductionLabel =
      result.deductionType === "legal" ? "deduções legais" : "desconto simplificado";

    const reductionRow =
      result.incomeTaxReduction > 0
        ? `
          <div class="salary-row">
            <dt>Redutor do IRRF 2026</dt>
            <dd>+ ${formatCurrency(result.incomeTaxReduction)}</dd>
          </div>
        `
        : "";

    results.salario.innerHTML = `
      <div class="result-content">
        <span class="result-kicker">Resultado estimado</span>
        <div class="salary-total">
          <p>Salário líquido</p>
          <strong>${formatCurrency(result.netSalary)}</strong>
        </div>

        <dl class="salary-breakdown">
          <div class="salary-row">
            <dt>Salário bruto</dt>
            <dd>${formatCurrency(result.grossSalary)}</dd>
          </div>
          <div class="salary-row discount">
            <dt>INSS</dt>
            <dd>− ${formatCurrency(result.inss)}</dd>
          </div>
          <div class="salary-row">
            <dt>Base de cálculo do IRRF</dt>
            <dd>${formatCurrency(result.calculationBase)}</dd>
          </div>
          <div class="salary-row discount">
            <dt>IRRF</dt>
            <dd>− ${formatCurrency(result.irrf)}</dd>
          </div>
          ${reductionRow}
          <div class="salary-row discount">
            <dt>Outros descontos</dt>
            <dd>− ${formatCurrency(result.otherDiscounts)}</dd>
          </div>
        </dl>

        <p class="salary-caption">
          Para o IRRF, o cálculo usou ${deductionLabel} de
          ${formatCurrency(result.incomeTaxDeduction)}. INSS e IRRF representam
          ${oneDecimalFormatter.format(result.effectiveMandatoryDiscountRate)}% do bruto.
          O FGTS não é descontado do salário do trabalhador.
        </p>
      </div>
    `;
  }

  forms.imc.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(forms.imc);
    results.imc.innerHTML = initialResultContent.imc;

    const weightInput = document.querySelector("#imc-peso");
    const heightInput = document.querySelector("#imc-altura");
    const weight = validateNumber(weightInput, {
      label: "o peso",
      min: 20,
      max: 350,
      rangeMessage: "Informe um peso entre 20 e 350 kg."
    });
    const height = validateNumber(heightInput, {
      label: "a altura",
      min: 100,
      max: 250,
      rangeMessage: "Informe uma altura entre 100 e 250 cm."
    });

    if (weight === null || height === null) {
      focusFirstError(forms.imc);
      return;
    }

    renderBMI(calculations.calculateBMI(weight, height));
  });

  forms.tmb.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(forms.tmb);
    results.tmb.innerHTML = initialResultContent.tmb;

    const ageInput = document.querySelector("#tmb-idade");
    const weightInput = document.querySelector("#tmb-peso");
    const heightInput = document.querySelector("#tmb-altura");
    const sex = forms.tmb.querySelector("input[name='sexo']:checked").value;
    const age = validateNumber(ageInput, {
      label: "a idade",
      labelCapitalized: "A idade",
      min: 18,
      max: 100,
      integer: true,
      rangeMessage: "Informe uma idade inteira entre 18 e 100 anos."
    });
    const weight = validateNumber(weightInput, {
      label: "o peso",
      min: 20,
      max: 350,
      rangeMessage: "Informe um peso entre 20 e 350 kg."
    });
    const height = validateNumber(heightInput, {
      label: "a altura",
      min: 100,
      max: 250,
      rangeMessage: "Informe uma altura entre 100 e 250 cm."
    });

    if (age === null || weight === null || height === null) {
      focusFirstError(forms.tmb);
      return;
    }

    renderTMB(calculations.calculateTMB(sex, age, weight, height), sex);
  });

  forms.salario.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors(forms.salario);
    results.salario.innerHTML = initialResultContent.salario;

    const grossInput = document.querySelector("#salario-bruto");
    const dependentsInput = document.querySelector("#salario-dependentes");
    const otherDiscountsInput = document.querySelector("#salario-outros");
    const grossSalary = validateNumber(grossInput, {
      label: "o salário bruto",
      min: 1,
      max: 1000000,
      currency: true,
      rangeMessage: "Informe um salário entre R$ 1,00 e R$ 1.000.000,00."
    });
    const dependents = validateNumber(dependentsInput, {
      label: "a quantidade de dependentes",
      labelCapitalized: "A quantidade de dependentes",
      min: 0,
      max: 20,
      integer: true,
      rangeMessage: "Informe uma quantidade inteira de 0 a 20."
    });
    const otherDiscounts = validateNumber(otherDiscountsInput, {
      label: "os outros descontos",
      min: 0,
      max: 1000000,
      currency: true,
      rangeMessage: "Informe um valor entre R$ 0,00 e R$ 1.000.000,00."
    });

    if (grossSalary === null || dependents === null || otherDiscounts === null) {
      focusFirstError(forms.salario);
      return;
    }

    if (otherDiscounts > grossSalary) {
      showError(otherDiscountsInput, "Os outros descontos não podem superar o salário bruto.");
      focusFirstError(forms.salario);
      return;
    }

    const result = calculations.calculateNetSalary(grossSalary, dependents, otherDiscounts);

    if (result.netSalary < 0) {
      showError(
        otherDiscountsInput,
        "Reduza os outros descontos: o valor informado deixaria o salário líquido negativo."
      );
      focusFirstError(forms.salario);
      return;
    }

    renderSalary(result);
  });

  document.querySelectorAll("[data-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.reset;
      forms[key].reset();
      clearErrors(forms[key]);
      results[key].innerHTML = initialResultContent[key];
      forms[key].querySelector("input:not([type='radio'])")?.focus();
    });
  });
})();
