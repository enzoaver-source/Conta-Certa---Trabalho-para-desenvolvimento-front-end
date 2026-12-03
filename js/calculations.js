(function (root, factory) {
  const calculations = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = calculations;
  } else {
    root.ContaCertaCalculos = calculations;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const INSS_BRACKETS_2026 = [
    { limit: 1621.0, rate: 0.075 },
    { limit: 2902.84, rate: 0.09 },
    { limit: 4354.27, rate: 0.12 },
    { limit: 8475.55, rate: 0.14 }
  ];

  const IRRF_TABLE_2026 = [
    { limit: 2428.8, rate: 0, deduction: 0 },
    { limit: 2826.65, rate: 0.075, deduction: 182.16 },
    { limit: 3751.05, rate: 0.15, deduction: 394.16 },
    { limit: 4664.68, rate: 0.225, deduction: 675.49 },
    { limit: Infinity, rate: 0.275, deduction: 908.73 }
  ];

  const DEPENDENT_DEDUCTION_2026 = 189.59;
  const SIMPLIFIED_DEDUCTION_2026 = 607.2;

  function roundCurrency(value) {
    const sign = value < 0 ? -1 : 1;
    return (sign * Math.round((Math.abs(value) + 1e-9) * 100)) / 100;
  }

  function calculateBMI(weightKg, heightCm) {
    const heightM = heightCm / 100;
    const value = weightKg / (heightM * heightM);

    let category;
    let tone;
    let message;

    if (value < 18.5) {
      category = "Abaixo do peso";
      tone = "watch";
      message = "O resultado está abaixo da faixa considerada adequada para adultos.";
    } else if (value < 25) {
      category = "Peso adequado";
      tone = "good";
      message = "O resultado está dentro da faixa considerada adequada para adultos.";
    } else if (value < 30) {
      category = "Sobrepeso";
      tone = "watch";
      message = "O resultado está acima da faixa considerada adequada para adultos.";
    } else if (value < 35) {
      category = "Obesidade grau I";
      tone = "alert";
      message = "O resultado corresponde à primeira faixa de obesidade na classificação do IMC.";
    } else if (value < 40) {
      category = "Obesidade grau II";
      tone = "alert";
      message = "O resultado corresponde à segunda faixa de obesidade na classificação do IMC.";
    } else {
      category = "Obesidade grau III";
      tone = "alert";
      message = "O resultado corresponde à terceira faixa de obesidade na classificação do IMC.";
    }

    const markerPosition = Math.max(3, Math.min(97, ((value - 15) / (42 - 15)) * 100));

    return {
      value,
      category,
      tone,
      message,
      markerPosition,
      idealWeightMin: 18.5 * heightM * heightM,
      idealWeightMax: 24.9 * heightM * heightM
    };
  }

  function calculateTMB(sex, age, weightKg, heightCm) {
    const commonPart = 10 * weightKg + 6.25 * heightCm - 5 * age;

    if (sex === "masculino") {
      return commonPart + 5;
    }

    if (sex === "feminino") {
      return commonPart - 161;
    }

    throw new Error("Sexo inválido para a equação de TMB.");
  }

  function calculateINSS(grossSalary) {
    let contribution = 0;
    let previousLimit = 0;

    for (const bracket of INSS_BRACKETS_2026) {
      if (grossSalary <= previousLimit) {
        break;
      }

      const taxableAmount = Math.min(grossSalary, bracket.limit) - previousLimit;
      contribution += taxableAmount * bracket.rate;
      previousLimit = bracket.limit;
    }

    return roundCurrency(contribution);
  }

  function calculateIRRF(grossSalary, inss, dependents) {
    const legalDeductions = roundCurrency(inss + dependents * DEPENDENT_DEDUCTION_2026);
    const usesLegalDeductions = legalDeductions >= SIMPLIFIED_DEDUCTION_2026;
    const deductionUsed = usesLegalDeductions ? legalDeductions : SIMPLIFIED_DEDUCTION_2026;
    const calculationBase = Math.max(0, roundCurrency(grossSalary - deductionUsed));
    const bracket = IRRF_TABLE_2026.find((item) => calculationBase <= item.limit);
    const taxBeforeReduction = roundCurrency(
      Math.max(0, calculationBase * bracket.rate - bracket.deduction)
    );

    let reduction = 0;

    if (grossSalary <= 5000) {
      reduction = Math.min(taxBeforeReduction, 312.89);
    } else if (grossSalary <= 7350) {
      const gradualReduction = roundCurrency(Math.max(0, 978.62 - 0.133145 * grossSalary));
      reduction = Math.min(taxBeforeReduction, gradualReduction);
    }

    reduction = roundCurrency(reduction);
    const tax = roundCurrency(Math.max(0, taxBeforeReduction - reduction));

    return {
      tax,
      calculationBase,
      deductionUsed: roundCurrency(deductionUsed),
      deductionType: usesLegalDeductions ? "legal" : "simplificada",
      legalDeductions,
      taxBeforeReduction,
      reduction
    };
  }

  function calculateNetSalary(grossSalary, dependents, otherDiscounts) {
    const inss = calculateINSS(grossSalary);
    const irrf = calculateIRRF(grossSalary, inss, dependents);
    const netSalary = roundCurrency(grossSalary - inss - irrf.tax - otherDiscounts);

    return {
      grossSalary: roundCurrency(grossSalary),
      inss,
      irrf: irrf.tax,
      otherDiscounts: roundCurrency(otherDiscounts),
      netSalary,
      calculationBase: irrf.calculationBase,
      incomeTaxDeduction: irrf.deductionUsed,
      deductionType: irrf.deductionType,
      taxBeforeReduction: irrf.taxBeforeReduction,
      incomeTaxReduction: irrf.reduction,
      effectiveMandatoryDiscountRate:
        grossSalary > 0 ? ((inss + irrf.tax) / grossSalary) * 100 : 0
    };
  }

  return {
    calculateBMI,
    calculateTMB,
    calculateINSS,
    calculateIRRF,
    calculateNetSalary,
    roundCurrency,
    constants: {
      INSS_BRACKETS_2026,
      IRRF_TABLE_2026,
      DEPENDENT_DEDUCTION_2026,
      SIMPLIFIED_DEDUCTION_2026
    }
  };
});
