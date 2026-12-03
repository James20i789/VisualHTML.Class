const examples = new Map([
  ['string', { value: 'Hola, mundo', literal: '"Hola, mundo"' }],
  ['number', { value: 42, literal: '42' }],
  ['boolean', { value: true, literal: 'true' }],
  ['undefined', { value: undefined, literal: 'undefined' }],
  ['null', {
    value: null,
    literal: 'null',
    explanation: 'El valor null es primitivo. Por compatibilidad histórica, typeof devuelve "object".',
  }],
  ['symbol', { value: Symbol('ejemplo'), literal: 'Symbol("ejemplo")' }],
  ['bigint', { value: 9007199254740993n, literal: '9007199254740993n' }],
]);

const type = document.querySelector('#tipo');
const value = document.querySelector('#value');
const result = document.querySelector('#result');
const explanation = document.querySelector('#explanation');

function renderExample() {
  const example = examples.get(type.value);
  value.textContent = example.literal;
  result.textContent = typeof example.value;
  explanation.textContent = example.explanation ?? '';
}

type.addEventListener('change', renderExample);
renderExample();
type.disabled = false;
