# Field Tools

Small, local-first tools for settlement checks and administrative handoffs.

**[Download v0.1.1](https://github.com/Linxiushen/field-tools/releases/download/v0.1.1/field-tools-v0.1.1.zip)** · [Report a non-sensitive workflow problem](https://github.com/Linxiushen/field-tools/issues/new?template=workflow-feedback.yml)

## Start here: settlement-file comparison

Compare two CSV files only when their amounts have explicitly comparable net meanings. The tool groups by order reference, carrier and currency, marks duplicate or ambiguous matches, and shows source rows alongside differences. The interface is in French.

A difference is **not** proof of a missing bank payment or recoverable money. No carrier-specific mapping is claimed; confirm field meanings before using your own generic data.

1. Download and unzip the release.
2. Open `index.html` in a current desktop browser, then choose **Comparer les fichiers**.
3. Start with the built-in synthetic example. Review the amount meaning, matching choices and exceptional rows before trying a permitted file.

The tools do not upload inputs or call a model. No sign-up or API key is required to run the downloaded files. Normal GitHub visits/downloads are still handled by GitHub. There is no analytics script or tracking pixel in the tools.

## Also included

| Tool | Intended task | Interface |
| --- | --- | --- |
| Notice → action card | Organize already-checked details for an **already-booked household bulky-waste pickup in Shinjuku**; export a checklist and calendar file. | Chinese, with Japanese source text |
| Case Desk | Record generic material descriptions, versions and owner-reported statuses; prepare a human-reviewed handoff. | Portuguese / English |

These do not book services, translate automatically, decide legal eligibility, verify identity or operate bank accounts. Examples are synthetic. Portuguese copy has not yet had native-speaker review.

## Help us test a real workflow

If you personally compare COD settlement files, tell us **one step you still have to do by hand** and what your current tool already handles. An issue is public: use invented IDs and values, never names, addresses, bank records, credentials, customer files or real exports.

We are evaluating usefulness; there are no verified customer outcomes or revenue claims. A free tool or a download is not a paid customer.

[Open the feedback form](https://github.com/Linxiushen/field-tools/issues/new?template=workflow-feedback.yml). A GitHub account is required to submit feedback.

## Limits and verification

- Input processing is local. Do not enter identity documents or private contact details. Local processing is not a guarantee of anonymization or device security.
- Case Desk does not automatically save; save an explicit local copy before refreshing.
- Recorded local and synthetic tests are bounded behaviour checks, not proof of production readiness, customer demand or legal correctness.
- This is a downloadable evaluation release. No public web-app hosting or payment flow is claimed.

Built independently by Leon. Not affiliated with a government, carrier, or workflow platform. This repository does not grant a general open-source licence.
