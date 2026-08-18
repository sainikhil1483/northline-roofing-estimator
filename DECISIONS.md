# Decisions

I used React/Vite for a fast, simple mobile interface and Express with PostgreSQL for the API and persistence layer. PostgreSQL JSONB keeps configuration flexible enough for owner-edited questions and option metadata while retaining a real transactional database. Each saved configuration becomes a new active version; the old version is deactivated in the same transaction. This prevents an editor from changing the record a homeowner is reading midway through a request and lets leads retain the version used for their estimate.

The API calculates the midpoint by adding the roof area times material rate (with 10% waste) to the area times the selected tear-off rate, then applying the selected pitch and story multipliers and adding the permit fee. It returns a low and high range at 12% below and above that midpoint. The browser gets only the final range, never the formula or rate inputs it uses.

The public configuration endpoint deliberately returns only question presentation data: keys, labels, validation limits, and option values/labels. Rate, multiplier, and tear-off metadata remains in the database and is read only by the server-side calculation engine. The protected owner endpoint returns the complete configuration because authenticated staff need to edit it.

The five seed questions are all required inputs to the agreed pricing formula, so the owner panel keeps those questions visible and prevents them from being disabled. This avoids silently substituting assumptions and producing inaccurate estimates. Future non-pricing qualification questions, such as a gutter question, can be toggled without affecting calculation integrity.

The legacy lead with version 1 contains an unavailable material and older questions. It is intentionally preserved exactly as historical data, rather than forced through version 3 validation. The string multiplier in the original export is normalized to a number in the seed. The historical estimate numbers are retained, but not treated as a test oracle because the brief says they may reflect a different formula.

In 24 hours I deliberately left out granular roles, full version history UI, adding arbitrary new question types, CSV export, and webhooks. A shared owner account with a signed HTTP-only session is the appropriate scope for Dale and Marcus. Before production I would ask Dale about tax inclusion, measurement source and minimum job size, whether permit fees vary by municipality, marketing consent, lead notification routing, and whether gutters should affect estimates or only lead qualification.

With another week I would add audited configuration history and rollback, robust server validation schemas, rate-change tests, email/webhook delivery, CSV export, password hashing and separate users, database migrations, and production observability.
