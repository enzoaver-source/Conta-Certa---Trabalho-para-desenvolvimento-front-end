const assert = require("node:assert/strict");
const {
  calculateBMI,
  calculateTMB,
  calculateINSS,
  calculateNetSalary,
  roundCurrency
} = require("../js/calculations.js");

function approximately(actual, expected, tolerance = 0.01) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Esperado aproximadamente ${expected}, mas o resultado foi ${actual}`
  );
}

function runTests() {
  const normalBMI = calculateBMI(70, 175);
  approximately(normalBMI.value, 22.86);
  assert.equal(normalBMI.category, "Peso adequado");

  const overweightBMI = calculateBMI(90, 175);
  approximately(overweightBMI.value, 29.39);
  assert.equal(overweightBMI.category, "Sobrepeso");

  approximately(calculateTMB("masculino", 30, 70, 175), 1648.75);
  approximately(calculateTMB("feminino", 30, 70, 175), 1482.75);

  assert.equal(calculateINSS(4000), 368.6);
  assert.equal(roundCurrency(121.575), 121.58, "Valores de meio centavo devem arredondar para cima");
  assert.equal(calculateINSS(1621), 121.58);
  assert.equal(calculateINSS(5000), 501.51);
  assert.equal(calculateINSS(6000), 641.51);
  assert.equal(calculateINSS(10000), 988.09);
  assert.equal(calculateINSS(20000), 988.09, "O INSS deve respeitar o teto de 2026");

  const salary4000 = calculateNetSalary(4000, 0, 0);
  assert.equal(salary4000.inss, 368.6);
  assert.equal(salary4000.irrf, 0);
  assert.equal(salary4000.netSalary, 3631.4);

  const salary5000 = calculateNetSalary(5000, 0, 0);
  assert.equal(salary5000.inss, 501.51);
  assert.equal(salary5000.irrf, 0);
  assert.equal(salary5000.netSalary, 4498.49);

  const salary6000 = calculateNetSalary(6000, 0, 0);
  assert.equal(salary6000.inss, 641.51);
  assert.equal(salary6000.calculationBase, 5358.49);
  assert.equal(salary6000.incomeTaxReduction, 179.75);
  assert.equal(salary6000.irrf, 385.1);
  assert.equal(salary6000.netSalary, 4973.39);

  const salary10000 = calculateNetSalary(10000, 0, 0);
  assert.equal(salary10000.inss, 988.09);
  assert.equal(salary10000.irrf, 1569.55);
  assert.equal(salary10000.netSalary, 7442.36);

  const salaryWithDependents = calculateNetSalary(6000, 2, 150);
  assert.equal(salaryWithDependents.deductionType, "legal");
  assert.equal(salaryWithDependents.otherDiscounts, 150);

  const transitionSalary = calculateNetSalary(5000.06, 0, 0);
  assert.equal(
    transitionSalary.irrf,
    roundCurrency(transitionSalary.taxBeforeReduction - transitionSalary.incomeTaxReduction),
    "A memória do IRRF deve fechar com os valores exibidos"
  );

  const limitReduction = calculateNetSalary(7350, 0, 0);
  const aboveReduction = calculateNetSalary(7350.01, 0, 0);
  assert.ok(limitReduction.incomeTaxReduction >= 0);
  assert.equal(aboveReduction.incomeTaxReduction, 0);

  assert.equal(calculateBMI(18.5 * 1.75 ** 2, 175).category, "Peso adequado");
  assert.equal(calculateBMI(25 * 1.75 ** 2, 175).category, "Sobrepeso");
  assert.equal(calculateBMI(30 * 1.75 ** 2, 175).category, "Obesidade grau I");

  console.log("✓ Testes concluídos: todos os cálculos estão corretos.");
}

runTests();
