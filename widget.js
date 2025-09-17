define([], function () {
  const CustomWidget = function () {
    const self = this;

    // Вспомогательная функция: получить сумму сделки из карточки, если доступна
    function getLeadAmount() {
      // amoCRM часто держит сумму в поле с атрибутами data-amount / input[name="price"].
      // Делicate fallback: пытаемся считать из DOM, иначе 0.
      const priceInput = document.querySelector('input[name="price"]');
      const raw = priceInput ? priceInput.value : "";
      const num = parseFloat(String(raw).replace(/\s+/g, "").replace(",", "."));
      return isNaN(num) ? 0 : num;
    }

    // Рендер блока виджета в правой панели карточки
    function mount() {
      // Контейнер правой панели
      const sidebar = document.querySelector('.card-fields__right, .js-entity-right-column, .entity-right');
      if (!sidebar) return;

      // Если уже смонтирован — обновим
      let root = document.getElementById('discount-widget');
      if (root) return;

      root = document.createElement('div');
      root.id = 'discount-widget';
      root.innerHTML = `
        <h4>Калькулятор скидки</h4>
        <div class="row">
          <input id="dw-base" type="number" step="0.01" placeholder="Сумма" />
          <input id="dw-disc" type="number" step="0.1" placeholder="% скидки" />
        </div>
        <div class="result">Итог: <span id="dw-total">—</span></div>
      `;
      sidebar.prepend(root);

      // Инициализация значений
      const baseInput = root.querySelector('#dw-base');
      const discInput = root.querySelector('#dw-disc');
      const totalEl = root.querySelector('#dw-total');

      baseInput.value = getLeadAmount() || "";

      function recalc() {
        const base = parseFloat(baseInput.value.replace(",", ".")) || 0;
        const disc = Math.min(100, Math.max(0, parseFloat(discInput.value.replace(",", ".")) || 0));
        const total = base * (1 - disc / 100);
        totalEl.textContent = Number.isFinite(total) ? total.toFixed(2) : '—';
      }

      baseInput.addEventListener('input', recalc);
      discInput.addEventListener('input', recalc);
      recalc();
    }

    this.callbacks = {
      // вызыватся при открытии карточки сделки
      render: function () {
        // небольшой таймаут, чтобы DOM карточки успел отрисоваться
        setTimeout(mount, 300);
        return true;
      },
      init: function () { return true; },
      bind_actions: function () { return true; },
      settings: function () { },
      onSave: function () { return true; },
      destroy: function () { }
    };

    return this;
  };

  return CustomWidget;
});
