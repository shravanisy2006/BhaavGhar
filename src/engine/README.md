# engine/

Pure, deterministic business logic. No I/O, no network, no React, no LLM.

- Net realization per mandi and for a local buyer offer (₹/qtl and total ₹)
- Itemized deductions: freight (shared-truck aware), hamali, commission, cess, transit shrinkage
- Quality-grade price positioning between min and modal
- Ranking and the cost-sensitivity "flip point"

Every rupee shown in the app is computed here and covered by unit tests in `tests/`.
