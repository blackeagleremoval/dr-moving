// DR Moving Co. — Moving cost calculator logic.
// Stage 4: category-specific input flows, guarded estimate ranges and
// query-parameter handoff to the quote request form.
//
// No prices are defined here. Approved rates live in calculator-config.js.
// When a category has no approved pricing data, the calculator never shows a
// number; it sends the customer to a personalized quote instead.
(function () {
  'use strict';

  var STRINGS = {
    en: {
      selectCategory: 'Please select a service category first.',
      completeFields: 'Please complete: ',
      invalidZip: 'Please enter a 5-digit ZIP Code.',
      invalidItemCount: 'Please enter at least one furniture item.',
      laborGroupLabel: 'packing or labor services',
      pendingTitle: 'Pricing configuration is pending owner approval.',
      pendingBody: 'No estimate can be generated until approved rates are supplied. Your answers can be sent with a personalized quote request.',
      estimateLabel: 'Approximate estimate',
      estimateNote: 'This is an approximate estimate, not a final quote. The final price depends on the actual inventory, access conditions, distance and services requested.',
      quoteCta: 'Request a free quote with these details'
    },
    es: {
      selectCategory: 'Primero selecciona una categor\u00eda de servicio.',
      completeFields: 'Completa: ',
      invalidZip: 'Ingresa un c\u00f3digo postal de 5 d\u00edgitos.',
      invalidItemCount: 'Ingresa al menos un mueble.',
      laborGroupLabel: 'servicios de empaque o mano de obra',
      pendingTitle: 'La configuraci\u00f3n de precios est\u00e1 pendiente de aprobaci\u00f3n del propietario.',
      pendingBody: 'No se puede generar una estimaci\u00f3n hasta que se suministren las tarifas aprobadas. Tus respuestas se pueden enviar con una solicitud de presupuesto personalizada.',
      estimateLabel: 'Estimaci\u00f3n aproximada',
      estimateNote: 'Esta es una estimaci\u00f3n aproximada, no un presupuesto definitivo. El precio final depende del inventario real, las condiciones de acceso, la distancia y los servicios solicitados.',
      quoteCta: 'Solicita un presupuesto gratuito con estos detalles'
    }
  };

  function isNumber(value) {
    return typeof value === 'number' && isFinite(value);
  }

  function toNumber(value) {
    return isNumber(value) ? value : null;
  }

  // Returns a range only when every component used by the mode is approved.
  // Missing rates, missing mileage or a disabled mode return null.
  function calculateEstimate(category, inputs, config) {
    var mode = config && config.modes ? config.modes[category] : null;
    if (!mode || mode.enabled !== true || mode.approved !== true) return null;

    var spread = toNumber(mode.rangeSpreadPercent);
    if (spread === null || spread < 0) return null;

    var total = 0;

    if (category === 'furniture') {
      var perItem = toNumber(mode.baseRatePerItem);
      var itemCount = toNumber(inputs.itemCount);
      if (perItem === null || itemCount === null || itemCount <= 0) return null;
      total = perItem * itemCount;
    } else {
      var base = toNumber(mode.baseRate);
      if (base === null) return null;
      total = base;

      var labor = mode.labor || {};
      var crewRate = toNumber(labor.crewHourlyRate);
      var hours = toNumber(labor.estimatedHours);
      if (crewRate !== null || hours !== null) {
        if (crewRate === null || hours === null) return null;
        total += crewRate * hours;
      }
    }

    // Distance pricing requires an owner-approved per-mile rate and a verified
    // road distance. The calculator never derives mileage from ZIP Codes.
    var mileRate = toNumber(mode.distanceRatePerMile);
    if (mileRate !== null) {
      var longDistance = inputs.distance === 'long' || inputs.jobType === 'pickup-delivery';
      if (longDistance) {
        var miles = toNumber(inputs.roadDistanceMiles);
        if (miles === null || miles <= 0) return null;
        total += mileRate * miles;
      }
    }

    var addOns = mode.addOns || {};
    var selectedAddOns = [
      ['packing', inputs.packing],
      ['unpacking', inputs.unpacking],
      ['disassembly', inputs.disassembly]
    ];
    for (var i = 0; i < selectedAddOns.length; i++) {
      if (selectedAddOns[i][1]) {
        var addOnRate = toNumber(addOns[selectedAddOns[i][0]]);
        if (addOnRate === null) return null;
        total += addOnRate;
      }
    }

    var access = mode.access || {};
    if (inputs.stairs) {
      var stairsRate = toNumber(access.stairs);
      if (stairsRate === null) return null;
      total += stairsRate;
    }
    if (inputs.noElevator) {
      var elevatorRate = toNumber(access.noElevator);
      if (elevatorRate === null) return null;
      total += elevatorRate;
    }

    if (!isFinite(total) || total <= 0) return null;

    var min = Math.max(0, total * (1 - spread / 100));
    var max = total * (1 + spread / 100);
    if (!isFinite(min) || !isFinite(max) || max <= 0) return null;

    return {
      min: Math.round(min),
      max: Math.round(max),
      currency: config.currency || 'USD'
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var calculator = document.getElementById('calculator');
    if (!calculator) return; // calculator not on this page

    var serviceSelect = document.getElementById('calc-service');
    var estimateBtn = document.getElementById('calc-estimate');
    var resultDiv = document.getElementById('calc-result');
    if (!serviceSelect || !estimateBtn || !resultDiv) return;

    var config = window.DRMoving && window.DRMoving.config ? window.DRMoving.config : {};
    var calcConfig = window.DRMoving && window.DRMoving.calculatorConfig
      ? window.DRMoving.calculatorConfig
      : { currency: 'USD', modes: {} };

    var lang = document.documentElement.lang === 'es' ? 'es' : 'en';
    var t = STRINGS[lang];
    var routeMap = config.routeMap || {};
    var quotePath = routeMap[lang] && routeMap[lang].quote
      ? routeMap[lang].quote
      : (lang === 'es' ? '/es/solicitar-presupuesto/' : '/en/request-a-quote/');
    var groups = calculator.querySelectorAll('[data-calc-category]');
    var initialResultHTML = resultDiv.innerHTML;
    var currencyFormatter = new Intl.NumberFormat(lang === 'es' ? 'es-US' : 'en-US', {
      style: 'currency',
      currency: calcConfig.currency || 'USD',
      maximumFractionDigits: 0
    });

    // ---------- Category-specific flow ----------
    function activeGroup() {
      var category = serviceSelect.value;
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].getAttribute('data-calc-category') === category) {
          return groups[i];
        }
      }
      return null;
    }

    function setCategoryVisibility() {
      var category = serviceSelect.value;
      for (var i = 0; i < groups.length; i++) {
        groups[i].hidden = groups[i].getAttribute('data-calc-category') !== category;
      }
    }

    function resetResult() {
      resultDiv.classList.remove('has-estimate');
      resultDiv.innerHTML = initialResultHTML;
    }

    function clearInvalid(group) {
      if (!group) return;
      var fields = group.querySelectorAll('[aria-invalid="true"]');
      for (var i = 0; i < fields.length; i++) {
        fields[i].removeAttribute('aria-invalid');
      }
      var checkGroups = group.querySelectorAll('.calc-checks-invalid');
      for (var j = 0; j < checkGroups.length; j++) {
        checkGroups[j].classList.remove('calc-checks-invalid');
      }
    }

    // ---------- Validation ----------
    function labelOf(field) {
      if (field.id) {
        var label = calculator.querySelector('label[for="' + field.id + '"]');
        if (label) return label.textContent.trim();
      }
      return field.name;
    }

    function isZipField(field) {
      return field.name === 'origin_zip' || field.name === 'destination_zip';
    }

    function validateGroup(group) {
      var invalid = [];
      var hasInvalidZip = false;
      var hasInvalidItemCount = false;
      var required = group.querySelectorAll('[data-calc-required]');

      for (var i = 0; i < required.length; i++) {
        var field = required[i];
        var value = (field.value || '').trim();
        var valid = value !== '';

        if (valid && isZipField(field)) {
          valid = /^[0-9]{5}$/.test(value);
          if (!valid) hasInvalidZip = true;
        }
        if (valid && field.name === 'fur_num_items') {
          var count = Number(value);
          valid = isFinite(count) && count >= 1;
          if (!valid) hasInvalidItemCount = true;
        }

        if (!valid) {
          field.setAttribute('aria-invalid', 'true');
          invalid.push(field);
        } else {
          field.removeAttribute('aria-invalid');
        }
      }

      var requiredGroups = group.querySelectorAll('[data-calc-required-group]');
      for (var j = 0; j < requiredGroups.length; j++) {
        var checkGroup = requiredGroups[j];
        var checked = checkGroup.querySelectorAll('input[type="checkbox"]:checked');
        if (!checked.length) {
          checkGroup.classList.add('calc-checks-invalid');
          checkGroup.setAttribute('aria-invalid', 'true');
          invalid.push(checkGroup);
        } else {
          checkGroup.classList.remove('calc-checks-invalid');
          checkGroup.removeAttribute('aria-invalid');
        }
      }

      return {
        valid: invalid.length === 0,
        invalid: invalid,
        hasInvalidZip: hasInvalidZip,
        hasInvalidItemCount: hasInvalidItemCount
      };
    }

    function validationMessage(validation) {
      var labels = [];
      var invalid = validation.invalid;
      for (var i = 0; i < invalid.length; i++) {
        var item = invalid[i];
        var label = item.getAttribute && item.getAttribute('data-calc-required-group')
          ? t.laborGroupLabel
          : labelOf(item);
        if (label && labels.indexOf(label) === -1) labels.push(label);
      }

      var message = t.completeFields + labels.join(', ') + '.';
      if (validation.hasInvalidZip) message += ' ' + t.invalidZip;
      if (validation.hasInvalidItemCount) message += ' ' + t.invalidItemCount;
      return message;
    }

    // ---------- Inputs ----------
    function collectInputs(group) {
      var inputs = {
        distance: '',
        jobType: '',
        itemCount: null,
        packing: false,
        unpacking: false,
        disassembly: false,
        stairs: false,
        noElevator: false,
        roadDistanceMiles: null
      };
      if (!group) return inputs;

      var distanceField = group.querySelector('[name="res_distance"], [name="com_distance"]');
      if (distanceField) inputs.distance = distanceField.value;

      var jobTypeField = group.querySelector('[name="fur_job_type"]');
      if (jobTypeField) inputs.jobType = jobTypeField.value;

      var itemCountField = group.querySelector('[name="fur_num_items"]');
      if (itemCountField && itemCountField.value !== '') {
        var count = Number(itemCountField.value);
        inputs.itemCount = isFinite(count) ? count : null;
      }

      var laborValues = [];
      var laborChecks = group.querySelectorAll('[name="labor_services"]:checked');
      for (var i = 0; i < laborChecks.length; i++) {
        laborValues.push(laborChecks[i].value);
      }

      inputs.packing = !!group.querySelector('[name="req_packing"]:checked') || laborValues.indexOf('packing') !== -1;
      inputs.unpacking = !!group.querySelector('[name="req_unpacking"]:checked') || laborValues.indexOf('unpacking') !== -1;
      inputs.disassembly = !!group.querySelector('[name="req_disassembly"]:checked') || laborValues.indexOf('disassembly') !== -1;
      inputs.stairs = !!group.querySelector('[name="req_stairs"]:checked');
      inputs.noElevator = inputs.stairs && !group.querySelector('[name="req_elevator"]:checked');

      return inputs;
    }

    function collectHandoffParams(group) {
      var params = new URLSearchParams();
      params.set('source', 'calculator');

      if (serviceSelect.value) {
        params.set('service_category', serviceSelect.value);
      }
      if (!group) return params;

      var fields = group.querySelectorAll('select[name], input[name], textarea[name]');
      for (var i = 0; i < fields.length; i++) {
        var field = fields[i];
        if (!field.name || field.disabled) continue;

        if (field.type === 'checkbox') {
          if (field.checked) params.append(field.name, field.value || 'yes');
          continue;
        }

        var value = (field.value || '').trim();
        if (value) params.set(field.name, value);
      }

      return params;
    }

    function quoteUrl(params) {
      return quotePath + '?' + params.toString();
    }

    // ---------- Result rendering ----------
    function renderMessage(message, title, body, params) {
      resultDiv.classList.remove('has-estimate');
      resultDiv.textContent = '';

      if (message) {
        var error = document.createElement('p');
        error.className = 'calc-error';
        error.textContent = message;
        resultDiv.appendChild(error);
      }

      if (title) {
        var heading = document.createElement('p');
        var strong = document.createElement('strong');
        strong.textContent = title;
        heading.appendChild(strong);
        resultDiv.appendChild(heading);
      }

      if (body) {
        var text = document.createElement('p');
        text.textContent = body;
        resultDiv.appendChild(text);
      }

      if (params) {
        var cta = document.createElement('p');
        cta.className = 'calc-cta';
        var link = document.createElement('a');
        link.className = 'btn btn-primary';
        link.href = quoteUrl(params);
        link.textContent = t.quoteCta;
        cta.appendChild(link);
        resultDiv.appendChild(cta);
      }
    }

    function renderEstimate(estimate, params) {
      resultDiv.classList.add('has-estimate');
      resultDiv.textContent = '';

      var label = document.createElement('p');
      label.className = 'estimate-label';
      label.textContent = t.estimateLabel;
      resultDiv.appendChild(label);

      var range = document.createElement('p');
      range.className = 'estimate-range';
      range.textContent = currencyFormatter.format(estimate.min) + ' \u2013 ' + currencyFormatter.format(estimate.max);
      resultDiv.appendChild(range);

      var note = document.createElement('p');
      note.className = 'estimate-note';
      note.textContent = t.estimateNote;
      resultDiv.appendChild(note);

      var cta = document.createElement('p');
      cta.className = 'calc-cta';
      var link = document.createElement('a');
      link.className = 'btn btn-primary';
      link.href = quoteUrl(params);
      link.textContent = t.quoteCta;
      cta.appendChild(link);
      resultDiv.appendChild(cta);
    }

    // ---------- Estimate action ----------
    function handleEstimate() {
      var group = activeGroup();
      if (!group) {
        renderMessage(t.selectCategory);
        serviceSelect.focus();
        return;
      }

      clearInvalid(group);
      var validation = validateGroup(group);
      if (!validation.valid) {
        renderMessage(validationMessage(validation));
        var first = validation.invalid[0];
        if (first) {
          if (first.getAttribute && first.getAttribute('data-calc-required-group')) {
            first = first.querySelector('input[type="checkbox"]') || first;
          }
          if (typeof first.focus === 'function') first.focus();
        }
        return;
      }

      var inputs = collectInputs(group);
      var params = collectHandoffParams(group);
      var estimate = calculateEstimate(serviceSelect.value, inputs, calcConfig);

      if (estimate) {
        params.set('estimate_min', String(estimate.min));
        params.set('estimate_max', String(estimate.max));
        renderEstimate(estimate, params);
      } else {
        // No approved pricing (or no reliable mileage): never invent a number.
        renderMessage(null, t.pendingTitle, t.pendingBody, params);
      }
    }

    // ---------- Wiring ----------
    serviceSelect.addEventListener('change', function () {
      setCategoryVisibility();
      resetResult();
    });

    estimateBtn.addEventListener('click', handleEstimate);

    // Clear an individual field error as soon as the customer fixes it.
    calculator.addEventListener('input', function (event) {
      var field = event.target;
      if (field && field.getAttribute && field.getAttribute('aria-invalid') === 'true') {
        field.removeAttribute('aria-invalid');
      }
    });
    calculator.addEventListener('change', function (event) {
      var field = event.target;
      if (field && field.getAttribute && field.getAttribute('aria-invalid') === 'true') {
        field.removeAttribute('aria-invalid');
      }
      var checkGroup = field && field.closest ? field.closest('[data-calc-required-group]') : null;
      if (checkGroup) {
        checkGroup.classList.remove('calc-checks-invalid');
        checkGroup.removeAttribute('aria-invalid');
      }
    });

    // Do not allow past dates in the optional moving-date fields.
    var today = new Date();
    var isoToday = today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0');
    var dateFields = calculator.querySelectorAll('input[type="date"]');
    for (var i = 0; i < dateFields.length; i++) {
      dateFields[i].setAttribute('min', isoToday);
    }

    setCategoryVisibility();
  });
})();
