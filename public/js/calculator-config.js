// DR Moving Co. — Public moving cost calculator pricing configuration.
//
// Status: PRICING_NOT_APPROVED
//
// No rates have been approved by the company yet. Every pricing mode is
// disabled and every amount is null on purpose. Do not put invented or
// estimated company prices in this file.
//
// To enable an estimate range for a category, the company must approve every
// amount used by that mode, then set `enabled: true`, `approved: true` and the
// corresponding values. Any amount still missing (null) makes the calculator
// route the customer to a personalized quote instead of showing a number.
//
// All values here are served to the browser and are public. Never store
// secrets, private pricing credentials or API keys in this file.
window.DRMoving = window.DRMoving || {};
window.DRMoving.calculatorConfig = {
  currency: 'USD',
  status: 'PRICING_NOT_APPROVED',
  modes: {
    residential: {
      enabled: false,
      approved: false,
      // Flat base service cost in USD.
      baseRate: null,
      // Optional labor component: crew hourly rate × estimated crew hours.
      labor: {
        crewHourlyRate: null,
        estimatedHours: null
      },
      // Optional per-mile rate. Long-distance estimates stay disabled until a
      // reliable road-distance value is available; no straight-line estimate
      // is ever produced.
      distanceRatePerMile: null,
      addOns: {
        packing: null,
        unpacking: null,
        disassembly: null
      },
      access: {
        stairs: null,
        noElevator: null
      },
      // Approved uncertainty spread, e.g. 10 for a −10% / +10% range.
      rangeSpreadPercent: null
    },

    commercial: {
      enabled: false,
      approved: false,
      baseRate: null,
      labor: {
        crewHourlyRate: null,
        estimatedHours: null
      },
      distanceRatePerMile: null,
      addOns: {
        packing: null,
        unpacking: null,
        disassembly: null
      },
      access: {
        stairs: null,
        noElevator: null
      },
      rangeSpreadPercent: null
    },

    'packing-labor': {
      enabled: false,
      approved: false,
      baseRate: null,
      labor: {
        crewHourlyRate: null,
        estimatedHours: null
      },
      addOns: {
        packing: null,
        unpacking: null,
        disassembly: null
      },
      access: {
        stairs: null,
        noElevator: null
      },
      rangeSpreadPercent: null
    },

    furniture: {
      enabled: false,
      approved: false,
      // Per furniture item. Distance, stairs and elevator adjust the range
      // only when the corresponding approved amounts are supplied.
      baseRatePerItem: null,
      distanceRatePerMile: null,
      access: {
        stairs: null,
        noElevator: null
      },
      rangeSpreadPercent: null
    }
  }
};
