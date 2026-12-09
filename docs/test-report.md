# Test report: Campus Escape API

## Verification record

The project verification recorded on December 10, 2026 completed with **55 checks passed and 0 failed**.

| Command or check | Result |
|---|---|
| npm test -- --verbose | 6 suites passed; 46 tests passed |
| npm run check | 55 passed; 0 failed |
| Render GET /api/v1/health | status: ok; database: up |

## Coverage of the automated checks

The Jest suite includes account login and registration, role and token handling, question-set and question CRUD, ownership and validation rules, cover upload validation, gameplay through completion, Hub results, API documentation, CORS, and result ranking.

The course check also verifies the Postman collection on a fresh database, a completed game in the Hub results, the OpenAPI document and Swagger UI, the portfolio documents and diagrams, and deployed API health.

## Notes

npm run check rebuilds and reseeds the development database as part of its fresh-database checks. Run it only when that reset is intended. The Jest suite uses its separate test database.
