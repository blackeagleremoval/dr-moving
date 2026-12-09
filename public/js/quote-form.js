// DR Moving Co. — Quote request form + Formspree integration.
// Stage 3: Multi-step form, accessible validation, Formspree AJAX, success redirect.
// Stage 4: allow-listed query-parameter prefill from the moving cost calculator.
// Core form works as a standard HTML POST if JavaScript fails.
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('quote-form');
    if (!form) return;

    var config = window.DRMoving && window.DRMoving.config ? window.DRMoving.config : {};
    var currentLang = document.documentElement.lang || 'en';
    var routeMap = config.routeMap || {};

    // ---------- State ----------
    var currentStep = 1;
    var totalSteps = 4;

    // ---------- Elements ----------
    var steps = form.querySelectorAll('.form-step');
    var prevBtn = document.getElementById('prev-btn');
    var nextBtn = document.getElementById('next-btn');
    var submitBtn = document.getElementById('submit-btn');
    var progressFill = document.getElementById('progress-fill');
    var stepIndicator = document.getElementById('step-indicator');
    var statusDiv = document.getElementById('form-status');

    // ---------- Calculator handoff ----------
    // Values arrive as query parameters from the homepage calculator. Only
    // allow-listed names are read, and every value is validated against the
    // matching form control before it is applied.
    var PREFILL_FIELDS = [
      'service_category',
      'res_property_type', 'res_bedrooms', 'res_distance',
      'com_space_type', 'com_space_size', 'com_distance', 'com_workstations',
      'labor_services', 'labor_volume',
      'fur_num_items', 'fur_description', 'fur_job_type',
      'origin_zip', 'destination_zip', 'move_date',
      'req_packing', 'req_unpacking', 'req_disassembly',
      'req_stairs', 'req_elevator'
    ];

    function loadCalculatorData() {
      var params;
      try {
        params = new URLSearchParams(window.location.search);
      } catch (e) {
        return; // older browser; form still works without prefill
      }

      var hasPrefill = params.get('source') === 'calculator' || params.has('service_category');
      if (!hasPrefill) return;

      var applied = 0;
      PREFILL_FIELDS.forEach(function (name) {
        var values = params.getAll(name);
        if (!values.length) return;
        if (applyPrefillValue(name, values)) applied++;
      });

      // Show the conditional group for the chosen category after the fields
      // have been populated, so prefilled values stay visible.
      toggleConditionalFields();

      // The handoff is only trusted as a customer-viewed estimate, never as an
      // approved amount.
      applyEstimateNote(params);

      if (applied > 0 || params.get('source') === 'calculator') {
        var sourceInput = form.querySelector('input[name="source"]');
        if (sourceInput) sourceInput.value = 'calculator-to-quote';
      }
    }

    function applyPrefillValue(name, values) {
      var fields = form.querySelectorAll('[name="' + name + '"]');
      var applied = false;

      fields.forEach(function (field) {
        if (field.type === 'checkbox' || field.type === 'radio') {
          if (values.indexOf(field.value) !== -1) {
            field.checked = true;
            applied = true;
          }
          return;
        }

        var value = values[0];
        if (!isAllowedPrefillValue(field, value)) return;

        field.value = value;
        applied = true;
      });

      return applied;
    }

    function isAllowedPrefillValue(field, value) {
      if (!value || value.length > 300) return false;

      if (field.tagName === 'SELECT') {
        for (var i = 0; i < field.options.length; i++) {
          if (field.options[i].value === value) return true;
        }
        return false;
      }

      if (field.type === 'number') {
        var number = Number(value);
        return isFinite(number) && number >= (Number(field.min) || 0);
      }

      if (field.type === 'date') {
        return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value);
      }

      if (field.name === 'origin_zip' || field.name === 'destination_zip') {
        return /^[0-9]{5}$/.test(value);
      }

      return true;
    }

    function applyEstimateNote(params) {
      var min = Number(params.get('estimate_min'));
      var max = Number(params.get('estimate_max'));
      if (!isFinite(min) || !isFinite(max) || min <= 0 || max < min || max > 10000000) return;

      var formatter = new Intl.NumberFormat(currentLang === 'es' ? 'es-US' : 'en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      });
      var range = formatter.format(min) + ' \u2013 ' + formatter.format(max);

      var hidden = form.querySelector('input[name="calculator_estimate_viewed"]');
      if (hidden) {
        hidden.value = 'USD ' + min + '-' + max + ' (customer-viewed calculator estimate; not a final quote)';
      }

      var note = document.getElementById('calculator-estimate-note');
      if (note) {
        note.textContent = currentLang === 'es'
          ? 'Estimaci\u00f3n que viste en la calculadora: ' + range + ' (aproximada, no es un presupuesto definitivo).'
          : 'Estimate you viewed in the calculator: ' + range + ' (approximate, not a final quote).';
        note.hidden = false;
      }
    }

    loadCalculatorData();

    // ---------- Step navigation ----------
    function showStep(step) {
      steps.forEach(function (el, idx) {
        if (idx + 1 === step) {
          el.classList.remove('hidden');
          el.setAttribute('aria-hidden', 'false');
        } else {
          el.classList.add('hidden');
          el.setAttribute('aria-hidden', 'true');
        }
      });

      // Progress bar
      if (progressFill) {
        var percent = ((step - 1) / (totalSteps - 1)) * 100;
        progressFill.style.width = percent + '%';
      }
      if (stepIndicator) {
        stepIndicator.textContent = step + ' of ' + totalSteps;
      }

      // Buttons
      if (prevBtn) prevBtn.disabled = step === 1;
      if (nextBtn) {
        if (step === totalSteps) {
          nextBtn.style.display = 'none';
          if (submitBtn) submitBtn.style.display = 'inline-block';
        } else {
          nextBtn.style.display = 'inline-block';
          if (submitBtn) submitBtn.style.display = 'none';
        }
      }

      validateStep(step);
    }

    // ---------- Validation ----------
    function clearError(field) {
      field.removeAttribute('aria-invalid');
      var errorEl = document.getElementById(field.id + '-error');
      if (errorEl) errorEl.textContent = '';
    }

    function showError(field, message) {
      field.setAttribute('aria-invalid', 'true');
      var errorId = field.id + '-error';
      var errorEl = document.getElementById(errorId);
      if (!errorEl) {
        errorEl = document.createElement('span');
        errorEl.id = errorId;
        errorEl.className = 'form-error';
        field.parentNode.appendChild(errorEl);
      }
      errorEl.textContent = message;
      errorEl.setAttribute('aria-live', 'assertive');
    }

    function validateStep(step) {
      var stepEl = steps[step - 1];
      if (!stepEl) return false;

      var required = stepEl.querySelectorAll('[required]');
      var valid = true;
      var firstInvalid = null;

      required.forEach(function (field) {
        clearError(field);
        var isValid = field.value !== '';
        if (field.type === 'checkbox') isValid = field.checked;
        if (field.type === 'radio') {
          var group = form.querySelectorAll('input[name="' + field.name + '"]:checked');
          isValid = group.length > 0;
        }
        if (!isValid) {
          showError(field, fieldValidationMessage(field));
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (statusDiv) {
        statusDiv.textContent = valid ? '' : validationStatusMessage();
      }

      if (!valid && firstInvalid) {
        firstInvalid.focus();
      }

      if (nextBtn && step < totalSteps) {
        nextBtn.disabled = !valid;
      }

      return valid;
    }

    function fieldValidationMessage(field) {
      var label = field.labels && field.labels[0] ? field.labels[0].textContent : 'This field';
      var msg = currentLang === 'es' ? 'Este campo es obligatorio.' : 'This field is required.';
      return label + ' — ' + msg;
    }

    function validationStatusMessage() {
      return currentLang === 'es'
        ? 'Por favor completa los campos obligatorios de este paso.'
        : 'Please complete the required fields in this step.';
    }

    // ---------- Conditional fields ----------
    function toggleConditionalFields() {
      var serviceSelect = form.querySelector('select[name="service_category"]');
      if (!serviceSelect) return;

      var service = serviceSelect.value;
      var groups = {
        residential: form.querySelectorAll('[data-conditional="residential"]'),
        commercial: form.querySelectorAll('[data-conditional="commercial"]'),
        'packing-labor': form.querySelectorAll('[data-conditional="packing-labor"]'),
        furniture: form.querySelectorAll('[data-conditional="furniture"]')
      };

      Object.keys(groups).forEach(function (key) {
        groups[key].forEach(function (el) {
          el.style.display = service === key ? '' : 'none';
        });
      });
    }

    var serviceSelect = form.querySelector('select[name="service_category"]');
    if (serviceSelect) {
      serviceSelect.addEventListener('change', toggleConditionalFields);
    }
    toggleConditionalFields();

    // Special items conditional description
    var specialItemsCheckbox = form.querySelector('input[name="req_special_items"]');
    var specialItemsDesc = document.getElementById('special_items_desc');
    if (specialItemsCheckbox && specialItemsDesc) {
      specialItemsCheckbox.addEventListener('change', function () {
        specialItemsDesc.style.display = specialItemsCheckbox.checked ? '' : 'none';
      });
    }

    // ---------- Navigation buttons ----------
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentStep > 1) {
          currentStep--;
          showStep(currentStep);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (validateStep(currentStep)) {
          if (currentStep < totalSteps) {
            currentStep++;
            showStep(currentStep);
          }
        }
      });
    }

    // Validate on user input for better UX
    form.addEventListener('input', function () { validateStep(currentStep); });
    form.addEventListener('change', function () { validateStep(currentStep); });

    // ---------- Formspree AJAX integration ----------
    function loadFormspreeAjax() {
      var endpoint = config.formspreeEndpoint || form.action;
      var successUrl = currentLang === 'es'
        ? (routeMap.es && routeMap.es.success ? routeMap.es.success : '/es/solicitud-recibida/')
        : (routeMap.en && routeMap.en.success ? routeMap.en.success : '/en/request-received/');

      var submitText = currentLang === 'es' ? 'ENVIAR MI SOLICITUD' : 'SUBMIT MY REQUEST';
      var submittingText = currentLang === 'es' ? 'Enviando\u2026' : 'Submitting\u2026';
      var submittingStatus = currentLang === 'es' ? 'Enviando tu solicitud\u2026' : 'Submitting your request\u2026';
      var successStatus = currentLang === 'es' ? '\u00a1Solicitud enviada con \u00e9xito!' : 'Request submitted successfully!';
      var errorStatus = currentLang === 'es' ? 'El env\u00edo fall\u00f3. Intenta de nuevo.' : 'Submission failed. Please try again.';

      var script = document.createElement('script');
      script.src = 'https://cdn.formspree.org/js/v3.0.0/formspree.min.js';
      script.onload = function () {
        try {
          formspree(endpoint, {
            onSubmit: function () {
              if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = submittingText;
              }
              if (statusDiv) statusDiv.textContent = submittingStatus;
            },
            onSuccess: function () {
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = submitText;
              }
              if (statusDiv) statusDiv.textContent = successStatus;
              // Redirect only on confirmed Formspree success
              window.location.href = successUrl;
            },
            onError: function () {
              if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = submitText;
              }
              if (statusDiv) statusDiv.textContent = errorStatus;
            }
          });
        } catch (e) {
          console.warn('Formspree AJAX not available; standard HTML POST fallback will be used.');
        }
      };
      script.onerror = function () {
        console.warn('Formspree AJAX library failed to load. Standard HTML POST fallback available.');
      };
      document.head.appendChild(script);
    }

    loadFormspreeAjax();

    // ---------- Form submit ----------
    form.addEventListener('submit', function (e) {
      // Validate all steps before allowing submission
      var allValid = true;
      for (var i = 1; i <= totalSteps; i++) {
        if (!validateStep(i)) {
          allValid = false;
          if (currentStep !== i) currentStep = i;
        }
      }
      if (!allValid) {
        e.preventDefault();
        showStep(currentStep);
        return;
      }

      // If Formspree AJAX loaded, it intercepts submission. Otherwise standard POST runs.
      // The onSubmit callback handles disabling the button and status text.
    });

    // ---------- Initialize ----------
    showStep(1);
  });
})();
