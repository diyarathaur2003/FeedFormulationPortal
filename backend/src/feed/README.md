# Feed Module – Layered Architecture

This folder implements the **Feed** domain using a layered architecture. Each file has a clear role, and dependencies must flow **top → down** only (Controller → Service → Repository → DB). Mappers and Validators support the Service layer.
This addresses any need to swap repositories in the future (As per product owner's requirements)
---

## Files

- **FeedController.js**  
  - Handles incoming HTTP requests (GET, POST, PUT, DELETE).  
  - Extracts request params/body, calls the `FeedService`, and returns responses.  
  - **Rule:** No business logic here — keep controllers thin.

- **FeedService.js**  
  - Contains business logic for the Feed domain.  
  - Orchestrates validation, calls the repository, and uses mappers for transformations.  
  - **Rule:** The “brains” of the module — defines what should happen.

- **FeedRepository.js**  
  - Encapsulates all database queries related to feeds.  
  - Provides CRUD methods (`createFeed`, `findFeedById`, etc.).  
  - **Rule:** Only data persistence — no business rules.

- **FeedMapper.js**  
  - Transforms data between **database entities** and **DTOs** (Data Transfer Objects).  
  - Keeps services/controllers independent of raw DB structures.  
  - **Rule:** Centralize mapping logic here.

- **FeedValidator.js**  
  - Defines validation rules for feed inputs (e.g., request payloads).  
  - Ensures only valid data reaches the service layer.  
  - **Rule:** Keep validation out of services/controllers.

---

## Rules & Conventions

1. **Single responsibility**: Each layer has exactly one job.  
2. **Top-down dependency only**: Controller → Service → Repository → DB.  
3. **Thin controllers, fat services**: Controllers delegate; services decide logic.  
4. **Repositories are stateless**: No rules beyond CRUD.  
5. **Mappers/Validators**: Always used inside services, never directly in controllers.

---

## Architecture Diagram

```
+-------------------+
|   FeedController  |
| (handles HTTP)    |
+---------+---------+
          |
          v
+-------------------+
|    FeedService    |
| (business logic,  |
|  uses validator & |
|   mapper)         |
+---------+---------+
          |
          v
+-------------------+
|  FeedRepository   |
| (DB operations)   |
+---------+---------+
          |
          v
+-------------------+
|  Database Layer   |
+-------------------+

      +-----------+
      | Validator |
      | (checks   |
      |  input)   |
      +-----------+

      +-----------+
      |  Mapper   |
      | (entity ↔ |
      |   DTO)    |
      +-----------+
```

---

## 🔑 When to Use What (Quick Guide)

- **Adding a new API endpoint** → Start in **Controller**, add a method, call the Service.  
- **Adding new business logic** (e.g., rules, conditions, workflows) → Implement in **Service**.  
- **Reading/writing data** → Add a method in **Repository**.  
- **Ensuring input is valid** (e.g., required fields, formats) → Add rules in **Validator**.  
- **Transforming data** (DB entity → DTO or vice versa) → Add/extend **Mapper**.  

---

